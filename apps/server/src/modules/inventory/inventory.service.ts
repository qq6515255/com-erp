import { Injectable, BadRequestException } from '@nestjs/common'
import { prisma } from '@dream-crm/database'

@Injectable()
export class InventoryService {
  async findAll(params: {
    warehouseId?: number
    keyword?: string
    page?: string | number
    pageSize?: string | number
    lowStock?: boolean
  }) {
    const warehouseId = params.warehouseId ? Number(params.warehouseId) : undefined
    const lowStock = params.lowStock !== undefined ? String(params.lowStock) === 'true' : undefined
    const pageNum = Number(params.page) || 1
    const pageSizeNum = Number(params.pageSize) || 20
    const { keyword } = params
    const where: any = {}
    if (warehouseId) where.warehouseId = warehouseId
    if (lowStock) {
      where.product = { ...where.product, minStock: { gt: 0 } }
      where.qty = { lte: 0 } // 简化：实际应对比 minStock
    }
    if (keyword) {
      where.product = {
        ...where.product,
        OR: [{ name: { contains: keyword, mode: 'insensitive' } }, { code: { contains: keyword } }],
      }
    }

    const [list, total] = await Promise.all([
      prisma.inventory.findMany({
        where,
        skip: (pageNum - 1) * pageSizeNum,
        take: pageSizeNum,
        include: {
          product: {
            select: {
              id: true,
              name: true,
              code: true,
              spec: true,
              minStock: true,
              defaultUnit: true,
            },
          },
          warehouse: { select: { id: true, name: true, code: true } },
          unit: { select: { id: true, name: true, shortName: true } },
        },
        orderBy: { productId: 'asc' },
      }),
      prisma.inventory.count({ where }),
    ])

    return {
      list,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(total / pageSizeNum),
    }
  }

  async getSummary(params: {
    keyword?: string
    page?: string | number
    pageSize?: string | number
  }) {
    const pageNum = Number(params.page) || 1
    const pageSizeNum = Number(params.pageSize) || 50
    const { keyword } = params

    // 按商品维度汇总库存（跨仓库）
    const products = await prisma.product.findMany({
      where: keyword
        ? {
            OR: [
              { name: { contains: keyword, mode: 'insensitive' } },
              { code: { contains: keyword } },
            ],
          }
        : undefined,
      select: {
        id: true,
        code: true,
        name: true,
        spec: true,
        minStock: true,
        defaultUnit: { select: { name: true, shortName: true } },
        inventoryItems: {
          select: {
            qty: true,
            costPrice: true,
            totalCost: true,
            availableQty: true,
            warehouse: { select: { name: true } },
          },
        },
      },
      skip: (pageNum - 1) * pageSizeNum,
      take: pageSizeNum,
      orderBy: { id: 'asc' },
    })

    const total = await prisma.product.count({
      where: keyword
        ? {
            OR: [
              { name: { contains: keyword, mode: 'insensitive' } },
              { code: { contains: keyword } },
            ],
          }
        : undefined,
    })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const summary = products.map((p: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const totalQty = p.inventoryItems.reduce((s: number, i: any) => s + Number(i.qty), 0)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const totalCost = p.inventoryItems.reduce(
        (s: number, i: any) => s + Number(i.totalCost || 0),
        0
      )
      const avgCost = totalQty > 0 ? totalCost / totalQty : 0
      return {
        productId: p.id,
        code: p.code,
        name: p.name,
        spec: p.spec,
        unit: p.defaultUnit?.shortName || p.defaultUnit?.name,
        totalQty,
        totalCost,
        avgCost,
        minStock: Number(p.minStock),
        isLowStock: totalQty <= Number(p.minStock) && Number(p.minStock) > 0,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        warehouseDetail: p.inventoryItems.map((i: any) => ({
          warehouse: i.warehouse.name,
          qty: Number(i.qty),
          availableQty: Number(i.availableQty),
          costPrice: Number(i.costPrice),
        })),
      }
    })

    return {
      list: summary,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(total / pageSizeNum),
    }
  }

  async getTransactions(params: {
    productId?: number
    warehouseId?: number
    ioType?: string
    startDate?: string
    endDate?: string
    page?: string | number
    pageSize?: string | number
  }) {
    const productId = params.productId ? Number(params.productId) : undefined
    const warehouseId = params.warehouseId ? Number(params.warehouseId) : undefined
    const pageNum = Number(params.page) || 1
    const pageSizeNum = Number(params.pageSize) || 20
    const { ioType, startDate, endDate } = params
    const where: any = {}
    if (productId) where.productId = productId
    if (warehouseId) where.warehouseId = warehouseId
    if (ioType) where.ioType = ioType
    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) where.createdAt.gte = new Date(startDate)
      if (endDate) where.createdAt.lte = new Date(endDate)
    }

    const [list, total] = await Promise.all([
      prisma.inventoryTransaction.findMany({
        where,
        skip: (pageNum - 1) * pageSizeNum,
        take: pageSizeNum,
        include: {
          product: { select: { id: true, name: true, code: true } },
          warehouse: { select: { id: true, name: true } },
          unit: { select: { id: true, name: true, shortName: true } },
        },
        orderBy: { id: 'desc' },
      }),
      prisma.inventoryTransaction.count({ where }),
    ])

    return {
      list,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(total / pageSizeNum),
    }
  }

  async getAlerts(params: { status?: string; page?: string | number; pageSize?: string | number }) {
    const pageNum = Number(params.page) || 1
    const pageSizeNum = Number(params.pageSize) || 20
    const { status = 'PENDING' } = params
    const where: any = {}
    if (status) where.status = status

    const [list, total] = await Promise.all([
      prisma.inventoryAlert.findMany({
        where,
        skip: (pageNum - 1) * pageSizeNum,
        take: pageSizeNum,
        include: {
          product: { select: { id: true, name: true, code: true, spec: true } },
          warehouse: { select: { id: true, name: true } },
        },
        orderBy: { id: 'desc' },
      }),
      prisma.inventoryAlert.count({ where }),
    ])

    return {
      list,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(total / pageSizeNum),
    }
  }

  async findByProduct(productId: number) {
    return prisma.inventory.findMany({
      where: { productId },
      include: {
        warehouse: { select: { id: true, name: true, code: true } },
        unit: { select: { id: true, name: true, shortName: true } },
      },
    })
  }

  async adjust(
    body: {
      productId: number
      warehouseId: number
      unitId: number
      adjustQty: number
      reason: string
    },
    operatorId: number
  ) {
    const { productId, warehouseId, unitId, adjustQty, reason } = body

    let inventory = await prisma.inventory.findUnique({
      where: { productId_warehouseId_unitId: { productId, warehouseId, unitId } },
    })

    const beforeQty = inventory ? Number(inventory.qty) : 0
    const afterQty = beforeQty + adjustQty

    if (afterQty < 0) {
      throw new BadRequestException('调整后库存不能为负数')
    }

    const costPrice = inventory ? Number(inventory.costPrice) : 0

    if (inventory) {
      inventory = await prisma.inventory.update({
        where: { id: inventory.id },
        data: {
          qty: afterQty,
          totalCost: afterQty * costPrice,
          availableQty: afterQty - Number(inventory.lockedQty),
          lastIoDate: new Date(),
        },
      })
    } else {
      inventory = await prisma.inventory.create({
        data: {
          productId,
          warehouseId,
          unitId,
          qty: afterQty,
          costPrice: 0,
          totalCost: 0,
          availableQty: afterQty,
          lockedQty: 0,
        },
      })
    }

    // 记录流水
    await prisma.inventoryTransaction.create({
      data: {
        productId,
        warehouseId,
        unitId,
        ioType: adjustQty > 0 ? 'STOCK_SURPLUS' : 'STOCK_LOSS',
        quantity: adjustQty,
        unitPrice: costPrice,
        totalAmount: adjustQty * costPrice,
        beforeQty,
        afterQty,
        operatorId,
        notes: reason,
      },
    })

    return inventory
  }

  async checkAndCreateAlerts() {
    // 检查所有库存是否低于最低库存量
    const lowStockItems = await prisma.$queryRaw<
      Array<{ productId: number; warehouseId: number; qty: number; minStock: number }>
    >`
      SELECT i."product_id" as "productId", i."warehouse_id" as "warehouseId", 
             i.qty, COALESCE(p.min_stock, 0) as "minStock"
      FROM inventory i
      JOIN product p ON p.id = i."product_id"
      WHERE p.min_stock > 0 AND i.qty <= p.min_stock
    `

    let created = 0
    for (const item of lowStockItems) {
      // 检查是否已有 PENDING 的预警
      const existing = await prisma.inventoryAlert.findFirst({
        where: {
          productId: item.productId,
          warehouseId: item.warehouseId,
          alertType: 'LOW_STOCK',
          status: 'PENDING',
        },
      })
      if (!existing) {
        await prisma.inventoryAlert.create({
          data: {
            productId: item.productId,
            warehouseId: item.warehouseId,
            alertType: 'LOW_STOCK',
            currentQty: item.qty,
            safeQty: item.minStock,
            suggestAction: '建议补货',
          },
        })
        created++
      }
    }

    return {
      checked: lowStockItems.length,
      created,
      message: `检查了 ${lowStockItems.length} 项，新创建 ${created} 条预警`,
    }
  }
}
