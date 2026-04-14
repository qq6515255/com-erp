import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
import type {
  ImportCustomerItemDto,
  ImportCustomersResultDto,
  ImportCustomerResultItemDto,
} from './dto/import-customer.dto'

@Injectable()
export class CustomerService {
  async findAll(params: { keyword?: string; page?: string | number; pageSize?: string | number }) {
    const { keyword, page = 1, pageSize = 20 } = params
    const pageNum = Number(page) || 1
    const pageSizeNum = Number(pageSize) || 20
    const where: any = {}
    if (keyword) {
      where.OR = [
        { name: { contains: keyword, mode: 'insensitive' } },
        { code: { contains: keyword } },
        { pinyin: { contains: keyword, mode: 'insensitive' } },
        { phone: { contains: keyword } },
      ]
    }
    const [list, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip: (pageNum - 1) * pageSizeNum,
        take: pageSizeNum,
        include: { category: true },
        orderBy: { id: 'desc' },
      }),
      prisma.customer.count({ where }),
    ])
    return {
      list,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(total / pageSizeNum),
    }
  }

  async findById(id: number) {
    return prisma.customer.findUnique({
      where: { id },
      include: { category: true, customerPrices: { include: { product: true } } },
    })
  }

  async create(data: any) {
    return prisma.customer.create({ data })
  }
  async update(id: number, data: any) {
    return prisma.customer.update({ where: { id }, data })
  }
  async remove(id: number) {
    return prisma.customer.update({ where: { id }, data: { status: false } })
  }

  /**
   * 批量导入客户
   * @param items 客户数据列表
   * @param skipDuplicate 是否跳过重复编码
   * @returns 导入结果
   */
  async importCustomers(
    items: ImportCustomerItemDto[],
    skipDuplicate = false
  ): Promise<ImportCustomersResultDto> {
    const results: ImportCustomerResultItemDto[] = []
    let successCount = 0
    let failCount = 0

    // 检查现有客户编码
    const existingCodes = new Set(
      (
        await prisma.customer.findMany({
          where: { code: { in: items.map((i) => i.code) } },
          select: { code: true },
        })
      ).map((c) => c.code)
    )

    // 逐条处理
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      const row = i + 2 // Excel行号从2开始（1是表头）

      try {
        // 验证必填字段
        if (!item.code || !item.code.trim()) {
          throw new Error('客户编码不能为空')
        }
        if (!item.name || !item.name.trim()) {
          throw new Error('客户名称不能为空')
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
            throw new Error(`客户编码 "${item.code}" 已存在`)
          }
        }

        // 创建客户
        const customer = await prisma.customer.create({
          data: {
            code: item.code.trim(),
            name: item.name.trim(),
            shortName: item.shortName?.trim(),
            contactPerson: item.contactPerson?.trim(),
            phone: item.phone?.trim(),
            mobile: item.mobile?.trim(),
            address: item.address?.trim(),
            area: item.area?.trim(),
            level: item.level?.trim() || 'NORMAL',
            creditLimit: item.creditLimit,
            paymentDays: item.paymentDays ?? 0,
            notes: item.notes?.trim(),
            status: true,
          },
        })

        // 记录成功
        existingCodes.add(item.code) // 防止同批重复
        results.push({
          row,
          code: item.code,
          name: item.name,
          success: true,
          customerId: customer.id,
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

    return {
      total: items.length,
      successCount,
      failCount,
      results,
    }
  }
}
