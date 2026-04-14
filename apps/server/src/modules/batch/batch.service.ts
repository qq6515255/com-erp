import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
import { BatchStatus } from '@prisma/client'
import { CreateBatchDto, UpdateBatchDto, BatchSelectDto } from './dto/batch.dto'

@Injectable()
export class BatchService {
  // 批次列表
  async findAll(params: {
    keyword?: string
    productId?: number
    warehouseId?: number
    status?: BatchStatus
    page?: string | number
    pageSize?: string | number
  }) {
    const pageNum = Number(params.page) || 1
    const pageSizeNum = Number(params.pageSize) || 20
    const { keyword, productId, warehouseId, status } = params

    const where: any = {}
    if (productId) where.productId = Number(productId)
    if (warehouseId) where.warehouseId = Number(warehouseId)
    if (status) where.status = status
    if (keyword) {
      where.OR = [
        { batchNo: { contains: keyword, mode: 'insensitive' } },
        { product: { name: { contains: keyword, mode: 'insensitive' } } },
        { product: { code: { contains: keyword } } },
      ]
    }

    const [list, total] = await Promise.all([
      prisma.batch.findMany({
        where,
        skip: (pageNum - 1) * pageSizeNum,
        take: pageSizeNum,
        include: {
          product: {
            select: { id: true, code: true, name: true, spec: true },
          },
          warehouse: {
            select: { id: true, code: true, name: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.batch.count({ where }),
    ])

    return {
      list: list.map((b) => ({
        ...b,
        quantity: Number(b.quantity),
        isExpired: b.expiryDate ? new Date(b.expiryDate) < new Date() : false,
        daysToExpiry: b.expiryDate
          ? Math.ceil((new Date(b.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
          : null,
      })),
      total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(total / pageSizeNum),
    }
  }

  // 批次详情
  async findOne(id: number) {
    const batch = await prisma.batch.findUnique({
      where: { id },
      include: {
        product: {
          select: { id: true, code: true, name: true, spec: true, defaultUnit: true },
        },
        warehouse: {
          select: { id: true, code: true, name: true },
        },
      },
    })

    if (!batch) {
      throw new NotFoundException('批次不存在')
    }

    return {
      ...batch,
      quantity: Number(batch.quantity),
      isExpired: batch.expiryDate ? new Date(batch.expiryDate) < new Date() : false,
      daysToExpiry: batch.expiryDate
        ? Math.ceil((new Date(batch.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        : null,
    }
  }

  // 创建批次（入库时调用）
  async create(dto: CreateBatchDto) {
    // 检查批次号是否已存在
    const existing = await prisma.batch.findFirst({
      where: {
        batchNo: dto.batchNo,
        productId: dto.productId,
        warehouseId: dto.warehouseId,
      },
    })

    if (existing) {
      throw new BadRequestException('该批次号在此仓库已存在')
    }

    // 检查商品和仓库是否存在
    const [product, warehouse] = await Promise.all([
      prisma.product.findUnique({ where: { id: dto.productId } }),
      prisma.warehouse.findUnique({ where: { id: dto.warehouseId } }),
    ])

    if (!product) {
      throw new BadRequestException('商品不存在')
    }
    if (!warehouse) {
      throw new BadRequestException('仓库不存在')
    }

    // 检查过期日期
    let status: BatchStatus = BatchStatus.ACTIVE
    if (dto.expiryDate && new Date(dto.expiryDate) < new Date()) {
      status = BatchStatus.EXPIRED
    }

    const batch = await prisma.batch.create({
      data: {
        batchNo: dto.batchNo,
        productId: dto.productId,
        warehouseId: dto.warehouseId,
        productionDate: dto.productionDate ? new Date(dto.productionDate) : null,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
        quantity: dto.quantity,
        status,
      },
      include: {
        product: { select: { id: true, code: true, name: true } },
        warehouse: { select: { id: true, code: true, name: true } },
      },
    })

    return batch
  }

  // 更新批次
  async update(id: number, dto: UpdateBatchDto) {
    const existing = await prisma.batch.findUnique({ where: { id } })
    if (!existing) {
      throw new NotFoundException('批次不存在')
    }

    // 如果更新过期日期，自动更新状态
    let status = dto.status || existing.status
    if (dto.expiryDate) {
      status = new Date(dto.expiryDate) < new Date() ? BatchStatus.EXPIRED : BatchStatus.ACTIVE
    }

    const batch = await prisma.batch.update({
      where: { id },
      data: {
        batchNo: dto.batchNo,
        productionDate: dto.productionDate ? new Date(dto.productionDate) : undefined,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
        quantity: dto.quantity,
        status,
      },
      include: {
        product: { select: { id: true, code: true, name: true } },
        warehouse: { select: { id: true, code: true, name: true } },
      },
    })

    return batch
  }

  // 获取即将过期的批次预警
  async getExpiringBatches(days: number = 30) {
    const now = new Date()
    const targetDate = new Date()
    targetDate.setDate(targetDate.getDate() + days)

    const batches = await prisma.batch.findMany({
      where: {
        expiryDate: {
          gte: now,
          lte: targetDate,
        },
        status: BatchStatus.ACTIVE,
        quantity: { gt: 0 },
      },
      include: {
        product: { select: { id: true, code: true, name: true, spec: true } },
        warehouse: { select: { id: true, code: true, name: true } },
      },
      orderBy: { expiryDate: 'asc' },
    })

    return batches.map((b) => ({
      ...b,
      quantity: Number(b.quantity),
      daysToExpiry: Math.ceil(
        (new Date(b.expiryDate!).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      ),
    }))
  }

  // 批次库存查询（按商品-仓库维度）
  async getInventory(params: { productId?: number; warehouseId?: number }) {
    const where: any = { quantity: { gt: 0 } }
    if (params.productId) where.productId = Number(params.productId)
    if (params.warehouseId) where.warehouseId = Number(params.warehouseId)

    const batches = await prisma.batch.findMany({
      where,
      include: {
        product: { select: { id: true, code: true, name: true, spec: true } },
        warehouse: { select: { id: true, code: true, name: true } },
      },
      orderBy: [{ expiryDate: 'asc' }, { createdAt: 'asc' }],
    })

    return batches.map((b) => ({
      ...b,
      quantity: Number(b.quantity),
      isExpired: b.expiryDate ? new Date(b.expiryDate) < new Date() : false,
      daysToExpiry: b.expiryDate
        ? Math.ceil((new Date(b.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        : null,
    }))
  }

  // 出库批次选择（FIFO/LIFO）
  async selectForOutbound(dto: BatchSelectDto) {
    const { productId, warehouseId, requiredQty, strategy = 'FIFO' } = dto

    // 查询可用批次（状态为 ACTIVE 且有库存）
    const batches = await prisma.batch.findMany({
      where: {
        productId,
        warehouseId,
        status: BatchStatus.ACTIVE,
        quantity: { gt: 0 },
      },
      orderBy:
        strategy === 'FIFO'
          ? [{ expiryDate: 'asc' }, { createdAt: 'asc' }] // FIFO: 先进先出，优先出快过期的
          : [{ expiryDate: 'desc' }, { createdAt: 'desc' }], // LIFO: 后进先出
    })

    if (batches.length === 0) {
      throw new BadRequestException('该商品在此仓库无可用批次')
    }

    // 计算总可用库存
    const totalAvailable = batches.reduce((sum, b) => sum + Number(b.quantity), 0)
    if (totalAvailable < requiredQty) {
      throw new BadRequestException(`库存不足，当前可用库存: ${totalAvailable}`)
    }

    // 分配出库数量
    const result: Array<{
      batchId: number
      batchNo: string
      quantity: number
      expiryDate: Date | null
      productionDate: Date | null
    }> = []

    let remainingQty = requiredQty

    for (const batch of batches) {
      if (remainingQty <= 0) break

      const batchQty = Number(batch.quantity)
      const takeQty = Math.min(batchQty, remainingQty)

      result.push({
        batchId: batch.id,
        batchNo: batch.batchNo,
        quantity: takeQty,
        expiryDate: batch.expiryDate,
        productionDate: batch.productionDate,
      })

      remainingQty -= takeQty
    }

    return {
      strategy,
      totalQty: requiredQty,
      batches: result,
    }
  }

  // 扣减批次库存（单据审核时调用）
  async deductStock(batchId: number, qty: number) {
    const batch = await prisma.batch.findUnique({ where: { id: batchId } })
    if (!batch) {
      throw new NotFoundException('批次不存在')
    }

    const newQty = Number(batch.quantity) - qty
    if (newQty < 0) {
      throw new BadRequestException('批次库存不足')
    }

    // 检查是否过期
    let status = batch.status
    if (batch.expiryDate && new Date(batch.expiryDate) < new Date()) {
      status = BatchStatus.EXPIRED
    }

    return prisma.batch.update({
      where: { id: batchId },
      data: {
        quantity: newQty,
        status,
      },
    })
  }

  // 增加批次库存（入库/退货时调用）
  async addStock(batchId: number, qty: number) {
    const batch = await prisma.batch.findUnique({ where: { id: batchId } })
    if (!batch) {
      throw new NotFoundException('批次不存在')
    }

    const newQty = Number(batch.quantity) + qty

    // 检查是否过期，如果过期则不再激活
    let status = batch.status
    if (batch.expiryDate && new Date(batch.expiryDate) >= new Date()) {
      status = BatchStatus.ACTIVE
    }

    return prisma.batch.update({
      where: { id: batchId },
      data: {
        quantity: newQty,
        status,
      },
    })
  }

  // 更新过期批次状态（定时任务调用）
  async updateExpiredStatus() {
    const result = await prisma.batch.updateMany({
      where: {
        expiryDate: { lt: new Date() },
        status: BatchStatus.ACTIVE,
      },
      data: {
        status: BatchStatus.EXPIRED,
      },
    })

    return {
      updated: result.count,
      message: `已将 ${result.count} 个过期批次标记为过期状态`,
    }
  }
}
