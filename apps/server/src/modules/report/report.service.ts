import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'

@Injectable()
export class ReportService {
  // 销售报表
  async salesReport(params: {
    startDate: string
    endDate: string
    groupBy?: string
    customerId?: number
  }) {
    const customerId = params.customerId ? Number(params.customerId) : undefined
    const { startDate, endDate, groupBy = 'product' } = params
    const dateFilter = {
      gte: new Date(startDate),
      lte: new Date(endDate),
    }

    if (groupBy === 'customer') {
      // 按客户维度
      const data = await prisma.bill.groupBy({
        by: ['customerId'],
        where: {
          billType: { in: ['DELIVERY', 'SALES_ORDER'] },
          status: { in: ['SUBMITTED', 'APPROVED', 'COMPLETED'] },
          billDate: dateFilter,
          customerId: customerId || undefined,
        },
        _sum: { totalAmount: true, finalAmount: true, taxAmount: true },
        _count: true,
      })

      // 获取客户名称
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const customerIds = data.map((d: any) => d.customerId).filter(Boolean) as number[]
      const customers = await prisma.customer.findMany({
        where: { id: { in: customerIds } },
        select: { id: true, name: true, code: true },
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const customerMap = new Map(customers.map((c: any) => [c.id, c]))

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return data.map((d: any) => ({
        customerId: d.customerId,
        customer: customerMap.get(d.customerId),
        totalAmount: d._sum.totalAmount || 0,
        finalAmount: d._sum.finalAmount || 0,
        taxAmount: d._sum.taxAmount || 0,
        billCount: d._count,
      }))
    }

    // 按商品维度
    const items = await prisma.billItem.findMany({
      where: {
        bill: {
          billType: { in: ['DELIVERY', 'SALES_ORDER'] },
          status: { in: ['SUBMITTED', 'APPROVED', 'COMPLETED'] },
          billDate: dateFilter,
          customerId: customerId || undefined,
        },
      },
      include: {
        product: { select: { id: true, name: true, code: true, spec: true } },
        unit: { select: { name: true, shortName: true } },
      },
    })

    // 聚合（按商品）
    const productMap = new Map<string, any>()
    for (const item of items) {
      const key = String(item.productId)
      if (!productMap.has(key)) {
        productMap.set(key, {
          productId: item.productId,
          product: item.product,
          unit: item.unit,
          totalQty: 0,
          totalAmount: 0,
          totalTax: 0,
          billCount: 0,
        })
      }
      const row = productMap.get(key)!
      row.totalQty += Number(item.qty)
      row.totalAmount += Number(item.amount)
      row.totalTax += Number(item.taxAmount || 0)
      row.billCount++
    }

    return Array.from(productMap.values()).sort(
      (a, b) => Number(b.totalAmount) - Number(a.totalAmount)
    )
  }

  // 采购报表
  async purchaseReport(params: { startDate: string; endDate: string; supplierId?: number }) {
    const supplierId = params.supplierId ? Number(params.supplierId) : undefined
    const { startDate, endDate } = params
    const dateFilter = { gte: new Date(startDate), lte: new Date(endDate) }

    const items = await prisma.billItem.findMany({
      where: {
        bill: {
          billType: { in: ['PURCHASE_IN', 'PURCHASE_ORDER'] },
          status: { in: ['SUBMITTED', 'APPROVED', 'COMPLETED'] },
          billDate: dateFilter,
          supplierId: supplierId || undefined,
        },
      },
      include: {
        product: { select: { id: true, name: true, code: true, spec: true } },
        unit: { select: { name: true, shortName: true } },
      },
    })

    const productMap = new Map<string, any>()
    for (const item of items) {
      const key = String(item.productId)
      if (!productMap.has(key)) {
        productMap.set(key, {
          productId: item.productId,
          product: item.product,
          unit: item.unit,
          totalQty: 0,
          totalAmount: 0,
          billCount: 0,
        })
      }
      const row = productMap.get(key)!
      row.totalQty += Number(item.qty)
      row.totalAmount += Number(item.amount)
      row.billCount++
    }

    return Array.from(productMap.values()).sort(
      (a, b) => Number(b.totalAmount) - Number(a.totalAmount)
    )
  }

  // 库存报表
  async inventoryReport(params: { warehouseId?: number; category?: string }) {
    const warehouseId = params.warehouseId ? Number(params.warehouseId) : undefined

    const inventory = await prisma.inventory.findMany({
      where: { warehouseId: warehouseId || undefined },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            code: true,
            spec: true,
            minStock: true,
            category: { select: { name: true } },
            defaultUnit: { select: { name: true, shortName: true } },
          },
        },
        warehouse: { select: { name: true, code: true } },
        unit: { select: { name: true, shortName: true } },
      },
      orderBy: { productId: 'asc' },
    })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return inventory.map((i: any) => ({
      productId: i.productId,
      product: i.product,
      warehouse: i.warehouse,
      unit: i.unit,
      qty: Number(i.qty),
      costPrice: Number(i.costPrice || 0),
      totalCost: Number(i.totalCost || 0),
      availableQty: Number(i.availableQty),
      minStock: Number(i.product.minStock),
      isLowStock: Number(i.qty) <= Number(i.product.minStock) && Number(i.product.minStock) > 0,
    }))
  }

  // 财务报表 - 收付款汇总
  async financeReport(params: { startDate: string; endDate: string }) {
    const { startDate, endDate } = params
    const dateFilter = { gte: new Date(startDate), lte: new Date(endDate) }

    // 应收汇总（客户维度）
    const salesBills = await prisma.bill.groupBy({
      by: ['customerId'],
      where: {
        billType: { in: ['DELIVERY', 'SALES_ORDER'] },
        status: { in: ['SUBMITTED', 'APPROVED', 'COMPLETED'] },
        billDate: dateFilter,
      },
      _sum: { finalAmount: true, paidAmount: true },
    })

    // 应付汇总（供应商维度）
    const purchaseBills = await prisma.bill.groupBy({
      by: ['supplierId'],
      where: {
        billType: { in: ['PURCHASE_IN', 'PURCHASE_ORDER'] },
        status: { in: ['SUBMITTED', 'APPROVED', 'COMPLETED'] },
        billDate: dateFilter,
      },
      _sum: { finalAmount: true, paidAmount: true },
    })

    // 收付款汇总
    const payments = await prisma.payment.groupBy({
      by: ['paymentType'],
      where: {
        status: 'CONFIRMED',
        billDate: dateFilter,
      },
      _sum: { totalAmount: true },
      _count: true,
    })

    return {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      receivable: salesBills.map((b: any) => ({
        customerId: b.customerId,
        totalAmount: b._sum.finalAmount || 0,
        paidAmount: b._sum.paidAmount || 0,
        unsettled: Number(b._sum.finalAmount || 0) - Number(b._sum.paidAmount || 0),
      })),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      payable: purchaseBills.map((b: any) => ({
        supplierId: b.supplierId,
        totalAmount: b._sum.finalAmount || 0,
        paidAmount: b._sum.paidAmount || 0,
        unsettled: Number(b._sum.finalAmount || 0) - Number(b._sum.paidAmount || 0),
      })),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      paymentSummary: payments.map((p: any) => ({
        type: p.paymentType,
        totalAmount: p._sum.totalAmount || 0,
        count: p._count,
      })),
    }
  }
}
