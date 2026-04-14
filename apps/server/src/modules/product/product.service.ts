import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
import { CacheService, CACHE_KEYS, CACHE_TTL } from '../../common/cache'
import type {
  ImportProductItemDto,
  ImportProductsResultDto,
  ImportResultItemDto,
} from './dto/import-product.dto'
import { CreateProductPriceDto, UpdateProductPriceDto } from './dto/product.dto'

@Injectable()
export class ProductService {
  constructor(private cache: CacheService) {}

  async findAll(params: {
    keyword?: string
    categoryId?: number
    page?: string | number
    pageSize?: string | number
    status?: boolean
  }) {
    const pageNum = Number(params.page) || 1
    const pageSizeNum = Number(params.pageSize) || 20
    const categoryId = params.categoryId ? Number(params.categoryId) : undefined
    const status = params.status !== undefined ? String(params.status) === 'true' : undefined
    const { keyword } = params

    // 构建缓存键
    const cacheKey = CacheService.generateKey(
      CACHE_KEYS.PRODUCT_LIST,
      keyword || 'all',
      categoryId || 'all',
      pageNum,
      pageSizeNum,
      status !== undefined ? String(status) : 'all'
    )

    // 使用缓存包装
    return this.cache.getOrSet(
      cacheKey,
      async () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const where: any = {}
        if (keyword) {
          where.OR = [
            { name: { contains: keyword, mode: 'insensitive' } },
            { code: { contains: keyword } },
            { pinyin: { contains: keyword, mode: 'insensitive' } },
            { barcode: { equals: keyword } },
          ]
        }
        if (categoryId) where.categoryId = categoryId
        if (status !== undefined) where.status = status

        const [list, total] = await Promise.all([
          prisma.product.findMany({
            where,
            skip: (pageNum - 1) * pageSizeNum,
            take: pageSizeNum,
            include: { category: true, defaultUnit: true, prices: true },
            orderBy: { id: 'desc' },
          }),
          prisma.product.count({ where }),
        ])
        return {
          list,
          total,
          page: pageNum,
          pageSize: pageSizeNum,
          totalPages: Math.ceil(total / pageSizeNum),
        }
      },
      CACHE_TTL.MEDIUM,
      [CACHE_KEYS.TAG_PRODUCTS]
    )
  }

  async findById(id: number) {
    const cacheKey = CacheService.generateKey(CACHE_KEYS.PRODUCT_DETAIL, id)

    return this.cache.getOrSet(
      cacheKey,
      async () => {
        return prisma.product.findUnique({
          where: { id },
          include: {
            category: true,
            defaultUnit: true,
            purchaseUnit: true,
            prices: true,
            customerPrices: true,
          },
        })
      },
      CACHE_TTL.LONG,
      [CACHE_KEYS.TAG_PRODUCTS]
    )
  }

  async create(data: any) {
    const result = await prisma.product.create({ data })

    // 失效商品列表缓存
    await this.cache.delByTag(CACHE_KEYS.TAG_PRODUCTS)

    return result
  }

  async update(id: number, data: any) {
    const result = await prisma.product.update({ where: { id }, data })

    // 失效相关缓存
    await Promise.all([
      this.cache.del(CacheService.generateKey(CACHE_KEYS.PRODUCT_DETAIL, id)),
      this.cache.delByTag(CACHE_KEYS.TAG_PRODUCTS),
    ])

    return result
  }

  async remove(id: number) {
    const result = await prisma.product.update({ where: { id }, data: { status: false } })

    // 失效相关缓存
    await Promise.all([
      this.cache.del(CacheService.generateKey(CACHE_KEYS.PRODUCT_DETAIL, id)),
      this.cache.delByTag(CACHE_KEYS.TAG_PRODUCTS),
    ])

    return result
  }

  /**
   * 根据条码查询商品
   * @param barcode 商品条码
   * @returns 商品信息（含价格、单位、分类）
   */
  async findByBarcode(barcode: string) {
    const cacheKey = CacheService.generateKey(CACHE_KEYS.PRODUCT_DETAIL, `barcode_${barcode}`)

    return this.cache.getOrSet(
      cacheKey,
      async () => {
        return prisma.product.findFirst({
          where: {
            barcode,
            status: true,
          },
          include: {
            category: true,
            defaultUnit: true,
            purchaseUnit: true,
            prices: true,
          },
        })
      },
      CACHE_TTL.LONG,
      [CACHE_KEYS.TAG_PRODUCTS]
    )
  }

  /**
   * 批量导入商品
   * @param items 商品数据列表
   * @param skipDuplicate 是否跳过重复编码
   * @returns 导入结果
   */
  async importProducts(
    items: ImportProductItemDto[],
    skipDuplicate = false
  ): Promise<ImportProductsResultDto> {
    const results: ImportResultItemDto[] = []
    let successCount = 0
    let failCount = 0

    // 预加载分类和单位数据，用于名称匹配
    const [categories, units] = await Promise.all([
      prisma.category.findMany({ where: { status: true }, select: { id: true, name: true } }),
      prisma.unit.findMany({
        where: { status: true },
        select: { id: true, name: true, shortName: true },
      }),
    ])

    // 构建名称到ID的映射
    const categoryNameToId = new Map(categories.map((c) => [c.name, c.id] as const))
    const unitNameToId = new Map<string, number>()
    for (const u of units) {
      if (u.name) unitNameToId.set(u.name, u.id)
      if (u.shortName) unitNameToId.set(u.shortName, u.id)
    }

    // 检查现有商品编码
    const existingCodes = new Set(
      (
        await prisma.product.findMany({
          where: { code: { in: items.map((i) => i.code) } },
          select: { code: true },
        })
      ).map((p) => p.code)
    )

    // 逐条处理
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      const row = i + 2 // Excel行号从2开始（1是表头）

      try {
        // 验证必填字段
        if (!item.code || !item.code.trim()) {
          throw new Error('商品编码不能为空')
        }
        if (!item.name || !item.name.trim()) {
          throw new Error('商品名称不能为空')
        }

        // 检查重复编码
        if (existingCodes.has(item.code)) {
          if (skipDuplicate) {
            results.push({
              row,
              code: item.code,
              name: item.name,
              success: true,
              error: '编码已存在，已跳过',
            })
            continue
          } else {
            throw new Error(`商品编码 "${item.code}" 已存在`)
          }
        }

        // 解析分类ID
        let categoryId: number | undefined
        if (item.categoryName) {
          categoryId = categoryNameToId.get(item.categoryName)
          if (!categoryId) {
            throw new Error(`分类 "${item.categoryName}" 不存在`)
          }
        }

        // 解析单位ID
        let defaultUnitId: number | undefined
        if (item.unitName) {
          defaultUnitId = unitNameToId.get(item.unitName)
          if (!defaultUnitId) {
            throw new Error(`单位 "${item.unitName}" 不存在`)
          }
        }

        // 创建商品
        const product = await prisma.product.create({
          data: {
            code: item.code.trim(),
            name: item.name.trim(),
            shortName: item.shortName?.trim(),
            categoryId,
            spec: item.spec?.trim(),
            model: item.model?.trim(),
            origin: item.origin?.trim(),
            barcode: item.barcode?.trim(),
            defaultUnitId,
            minStock: item.minStock ?? 0,
            maxStock: item.maxStock,
            status: item.status ?? true,
            notes: item.notes?.trim(),
          },
        })

        // 记录成功
        existingCodes.add(item.code) // 防止同批重复
        results.push({
          row,
          code: item.code,
          name: item.name,
          success: true,
          productId: product.id,
        })
        successCount++
      } catch (error) {
        // 记录失败
        results.push({
          row,
          code: item.code,
          name: item.name,
          success: false,
          error: error instanceof Error ? error.message : '未知错误',
        })
        failCount++
      }
    }

    // 失效商品列表缓存
    if (successCount > 0) {
      await this.cache.delByTag(CACHE_KEYS.TAG_PRODUCTS)
    }

    return {
      total: items.length,
      successCount,
      failCount,
      results,
    }
  }

  // ==================== 价格管理方法 ====================

  /**
   * 获取商品所有价格
   */
  async getPrices(productId: number) {
    return prisma.productPrice.findMany({
      where: { productId },
      orderBy: { priceType: 'asc' },
    })
  }

  /**
   * 添加商品价格
   */
  async addPrice(productId: number, dto: CreateProductPriceDto) {
    // 检查商品是否存在
    const product = await prisma.product.findUnique({ where: { id: productId } })
    if (!product) {
      throw new NotFoundException('商品不存在')
    }

    // 检查该价格类型是否已存在
    const existing = await prisma.productPrice.findUnique({
      where: {
        productId_priceType: {
          productId,
          priceType: dto.priceType as any,
        },
      },
    })
    if (existing) {
      throw new BadRequestException(`该商品已存在${dto.priceType}价格，请使用更新接口`)
    }

    const result = await prisma.productPrice.create({
      data: {
        productId,
        priceType: dto.priceType as any,
        price: dto.price,
        minQuantity: dto.minQuantity ?? 1,
        isActive: dto.isActive ?? true,
      },
    })

    // 失效商品缓存
    await this.invalidateProductCache(productId)

    return result
  }

  /**
   * 更新商品价格
   */
  async updatePrice(productId: number, priceId: number, dto: UpdateProductPriceDto) {
    // 检查价格记录是否存在
    const existing = await prisma.productPrice.findFirst({
      where: { id: priceId, productId },
    })
    if (!existing) {
      throw new NotFoundException('价格记录不存在')
    }

    const result = await prisma.productPrice.update({
      where: { id: priceId },
      data: {
        ...(dto.price !== undefined && { price: dto.price }),
        ...(dto.minQuantity !== undefined && { minQuantity: dto.minQuantity }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    })

    // 失效商品缓存
    await this.invalidateProductCache(productId)

    return result
  }

  /**
   * 删除商品价格
   */
  async removePrice(productId: number, priceId: number) {
    // 检查价格记录是否存在
    const existing = await prisma.productPrice.findFirst({
      where: { id: priceId, productId },
    })
    if (!existing) {
      throw new NotFoundException('价格记录不存在')
    }

    await prisma.productPrice.delete({ where: { id: priceId } })

    // 失效商品缓存
    await this.invalidateProductCache(productId)

    return { success: true }
  }

  /**
   * 失效商品相关缓存
   */
  private async invalidateProductCache(productId: number) {
    await Promise.all([
      this.cache.del(CacheService.generateKey(CACHE_KEYS.PRODUCT_DETAIL, productId)),
      this.cache.delByTag(CACHE_KEYS.TAG_PRODUCTS),
    ])
  }
}
