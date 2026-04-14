import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
import { CacheService, CACHE_TTL } from '../../common/cache/cache.service'

// 报表类型定义
type ReportType = 'sales' | 'purchase' | 'inventory' | 'finance'

// 钻取结果类型
interface DrillDownDetail {
  productId: number
  productName: string
  productCode: string
  qty: number
  amount: number
  unitName: string
  billNo: string
  billDate: Date
  billType: string
  customerId?: number
  customerName?: string
}

interface DrillDownBill {
  id: number
  billNo: string
  billType: string
  billDate: Date
  totalAmount: number
  finalAmount: number
  status: string
  customerName?: string
  supplierName?: string
}

// 同比环比结果类型
interface ComparisonResult {
  currentPeriod: {
    totalAmount: number
    totalCount: number
    avgAmount: number
  }
  previousPeriod: {
    totalAmount: number
    totalCount: number
    avgAmount: number
  }
  change: {
    amountChange: number
    amountChangePercent: number
    countChange: number
    countChangePercent: number
  }
  trend: 'up' | 'down' | 'stable'
}

@Injectable()
export class ReportService {
  constructor(private cacheService: CacheService) {}

  // ==================== 销售报表 ====================

  /**
   * 销售报表 - 支持缓存
   */
  async salesReport(params: {
    startDate: string
    endDate: string
    groupBy?: string
    customerId?: number
  }) {
    const { startDate, endDate, groupBy = 'product', customerId } = params
    const cacheKey = CacheService.generateKey(
      'report:sales',
      groupBy,
      startDate,
      endDate,
      customerId || 'all'
    )

    return this.cacheService.getOrSet(
      cacheKey,
      () => this._computeSalesReport(params),
      CACHE_TTL.MEDIUM
    )
  }

  private async _computeSalesReport(params: {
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

      const customerIds = data.map((d) => d.customerId).filter(Boolean) as number[]
      const customers = await prisma.customer.findMany({
        where: { id: { in: customerIds } },
        select: { id: true, name: true, code: true },
      })
      const customerMap = new Map(customers.map((c) => [c.id, c]))

      return data.map((d) => ({
        customerId: d.customerId,
        customer: customerMap.get(d.customerId as number),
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

  // ==================== 采购报表 ====================

  /**
   * 采购报表 - 支持缓存
   */
  async purchaseReport(params: { startDate: string; endDate: string; supplierId?: number }) {
    const { startDate, endDate, supplierId } = params
    const cacheKey = CacheService.generateKey(
      'report:purchase',
      startDate,
      endDate,
      supplierId || 'all'
    )

    return this.cacheService.getOrSet(
      cacheKey,
      () => this._computePurchaseReport(params),
      CACHE_TTL.MEDIUM
    )
  }

  private async _computePurchaseReport(params: {
    startDate: string
    endDate: string
    supplierId?: number
  }) {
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

  // ==================== 库存报表 ====================

  /**
   * 库存报表 - 支持缓存
   */
  async inventoryReport(params: { warehouseId?: number; category?: string }) {
    const { warehouseId, category } = params
    const cacheKey = CacheService.generateKey(
      'report:inventory',
      warehouseId || 'all',
      category || 'all'
    )

    return this.cacheService.getOrSet(
      cacheKey,
      () => this._computeInventoryReport(params),
      CACHE_TTL.SHORT
    )
  }

  private async _computeInventoryReport(params: { warehouseId?: number; category?: string }) {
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

    return inventory.map((i) => ({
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

  // ==================== 财务报表 ====================

  /**
   * 财务报表 - 收付款汇总
   */
  async financeReport(params: { startDate: string; endDate: string }) {
    const { startDate, endDate } = params
    const cacheKey = CacheService.generateKey('report:finance', startDate, endDate)

    return this.cacheService.getOrSet(
      cacheKey,
      () => this._computeFinanceReport(params),
      CACHE_TTL.MEDIUM
    )
  }

  private async _computeFinanceReport(params: { startDate: string; endDate: string }) {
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
      receivable: salesBills.map((b) => ({
        customerId: b.customerId,
        totalAmount: b._sum.finalAmount || 0,
        paidAmount: b._sum.paidAmount || 0,
        unsettled: Number(b._sum.finalAmount || 0) - Number(b._sum.paidAmount || 0),
      })),
      payable: purchaseBills.map((b) => ({
        supplierId: b.supplierId,
        totalAmount: b._sum.finalAmount || 0,
        paidAmount: b._sum.paidAmount || 0,
        unsettled: Number(b._sum.finalAmount || 0) - Number(b._sum.paidAmount || 0),
      })),
      paymentSummary: payments.map((p) => ({
        type: p.paymentType,
        totalAmount: p._sum.totalAmount || 0,
        count: p._count,
      })),
    }
  }

  // ==================== 报表钻取功能 ====================

  /**
   * 获取明细数据（钻取到明细）
   */
  async getReportDetail(
    reportType: ReportType,
    params: {
      productId?: number
      customerId?: number
      supplierId?: number
      startDate: string
      endDate: string
    }
  ): Promise<DrillDownDetail[]> {
    const { productId, customerId, supplierId, startDate, endDate } = params
    const dateFilter = {
      gte: new Date(startDate),
      lte: new Date(endDate),
    }

    // 根据报表类型确定单据类型
    let billTypes: string[] = []
    switch (reportType) {
      case 'sales':
        billTypes = ['DELIVERY', 'SALES_ORDER']
        break
      case 'purchase':
        billTypes = ['PURCHASE_IN', 'PURCHASE_ORDER']
        break
      case 'finance':
        billTypes = ['DELIVERY', 'SALES_ORDER', 'PURCHASE_IN', 'PURCHASE_ORDER']
        break
      default:
        return []
    }

    const items = await prisma.billItem.findMany({
      where: {
        productId: productId || undefined,
        bill: {
          billType: { in: billTypes },
          status: { in: ['SUBMITTED', 'APPROVED', 'COMPLETED'] },
          billDate: dateFilter,
          customerId: customerId || undefined,
          supplierId: supplierId || undefined,
        },
      },
      include: {
        product: { select: { id: true, name: true, code: true } },
        unit: { select: { name: true, shortName: true } },
        bill: {
          select: {
            billNo: true,
            billDate: true,
            billType: true,
            customer: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { bill: { billDate: 'desc' } },
    })

    return items.map((item) => ({
      productId: item.productId,
      productName: item.product.name,
      productCode: item.product.code,
      qty: Number(item.qty),
      amount: Number(item.amount),
      unitName: item.unit?.shortName || item.unit?.name || '',
      billNo: item.bill.billNo,
      billDate: item.bill.billDate,
      billType: item.bill.billType,
      customerId: item.bill.customer?.id,
      customerName: item.bill.customer?.name,
    }))
  }

  /**
   * 获取关联单据（钻取到单据）
   */
  async getRelatedBills(
    reportType: ReportType,
    params: {
      productId?: number
      customerId?: number
      supplierId?: number
      startDate?: string
      endDate?: string
    }
  ): Promise<DrillDownBill[]> {
    const { productId, customerId, supplierId, startDate, endDate } = params

    // 构建日期过滤
    const dateFilter =
      startDate && endDate
        ? {
            gte: new Date(startDate),
            lte: new Date(endDate),
          }
        : undefined

    // 根据报表类型确定单据类型
    let billTypes: string[] = []
    switch (reportType) {
      case 'sales':
        billTypes = ['DELIVERY', 'SALES_ORDER']
        break
      case 'purchase':
        billTypes = ['PURCHASE_IN', 'PURCHASE_ORDER']
        break
      case 'finance':
        billTypes = ['DELIVERY', 'SALES_ORDER', 'PURCHASE_IN', 'PURCHASE_ORDER']
        break
      default:
        return []
    }

    // 如果指定了商品，需要通过 BillItem 查询
    let billIds: number[] | undefined
    if (productId) {
      const billItems = await prisma.billItem.findMany({
        where: { productId },
        select: { billId: true },
      })
      billIds = [...new Set(billItems.map((item) => item.billId))]
    }

    const bills = await prisma.bill.findMany({
      where: {
        id: billIds ? { in: billIds } : undefined,
        billType: { in: billTypes },
        status: { in: ['SUBMITTED', 'APPROVED', 'COMPLETED'] },
        billDate: dateFilter,
        customerId: customerId || undefined,
        supplierId: supplierId || undefined,
      },
      include: {
        customer: { select: { name: true } },
        supplier: { select: { name: true } },
      },
      orderBy: { billDate: 'desc' },
      take: 100,
    })

    return bills.map((bill) => ({
      id: bill.id,
      billNo: bill.billNo,
      billType: bill.billType,
      billDate: bill.billDate,
      totalAmount: Number(bill.totalAmount),
      finalAmount: Number(bill.finalAmount),
      status: bill.status,
      customerName: bill.customer?.name,
      supplierName: bill.supplier?.name,
    }))
  }

  // ==================== 同比环比分析 ====================

  /**
   * 同比分析（与去年同期比较）
   */
  async getYearOverYear(
    reportType: ReportType,
    params: {
      startDate: string
      endDate: string
      customerId?: number
      supplierId?: number
    }
  ): Promise<ComparisonResult> {
    const { startDate, endDate, customerId, supplierId } = params

    // 计算去年同期时间段
    const currentStart = new Date(startDate)
    const currentEnd = new Date(endDate)

    const previousStart = new Date(currentStart)
    previousStart.setFullYear(previousStart.getFullYear() - 1)

    const previousEnd = new Date(currentEnd)
    previousEnd.setFullYear(previousEnd.getFullYear() - 1)

    // 获取当期数据
    const currentData = await this.getPeriodData(reportType, {
      startDate,
      endDate,
      customerId,
      supplierId,
    })

    // 获取去年同期数据
    const previousData = await this.getPeriodData(reportType, {
      startDate: previousStart.toISOString().split('T')[0],
      endDate: previousEnd.toISOString().split('T')[0],
      customerId,
      supplierId,
    })

    return this.computeComparison(currentData, previousData)
  }

  /**
   * 环比分析（与上期比较）
   */
  async getMonthOverMonth(
    reportType: ReportType,
    params: {
      startDate: string
      endDate: string
      customerId?: number
      supplierId?: number
    }
  ): Promise<ComparisonResult> {
    const { startDate, endDate, customerId, supplierId } = params

    // 计算上期时间段
    const currentStart = new Date(startDate)
    const currentEnd = new Date(endDate)
    const daysDiff = Math.ceil(
      (currentEnd.getTime() - currentStart.getTime()) / (1000 * 60 * 60 * 24)
    )

    const previousEnd = new Date(currentStart)
    previousEnd.setDate(previousEnd.getDate() - 1)

    const previousStart = new Date(previousEnd)
    previousStart.setDate(previousStart.getDate() - daysDiff)

    // 获取当期数据
    const currentData = await this.getPeriodData(reportType, {
      startDate,
      endDate,
      customerId,
      supplierId,
    })

    // 获取上期数据
    const previousData = await this.getPeriodData(reportType, {
      startDate: previousStart.toISOString().split('T')[0],
      endDate: previousEnd.toISOString().split('T')[0],
      customerId,
      supplierId,
    })

    return this.computeComparison(currentData, previousData)
  }

  /**
   * 获取指定周期的数据
   */
  private async getPeriodData(
    reportType: ReportType,
    params: {
      startDate: string
      endDate: string
      customerId?: number
      supplierId?: number
    }
  ): Promise<{ totalAmount: number; totalCount: number }> {
    const { startDate, endDate, customerId, supplierId } = params
    const dateFilter = {
      gte: new Date(startDate),
      lte: new Date(endDate),
    }

    let billTypes: string[] = []
    switch (reportType) {
      case 'sales':
        billTypes = ['DELIVERY', 'SALES_ORDER']
        break
      case 'purchase':
        billTypes = ['PURCHASE_IN', 'PURCHASE_ORDER']
        break
      case 'finance':
        billTypes = ['DELIVERY', 'SALES_ORDER', 'PURCHASE_IN', 'PURCHASE_ORDER']
        break
      default:
        return { totalAmount: 0, totalCount: 0 }
    }

    const result = await prisma.bill.aggregate({
      where: {
        billType: { in: billTypes },
        status: { in: ['SUBMITTED', 'APPROVED', 'COMPLETED'] },
        billDate: dateFilter,
        customerId: customerId || undefined,
        supplierId: supplierId || undefined,
      },
      _sum: { finalAmount: true },
      _count: true,
    })

    return {
      totalAmount: Number(result._sum.finalAmount || 0),
      totalCount: result._count,
    }
  }

  /**
   * 计算同比环比结果
   */
  private computeComparison(
    current: { totalAmount: number; totalCount: number },
    previous: { totalAmount: number; totalCount: number }
  ): ComparisonResult {
    const amountChange = current.totalAmount - previous.totalAmount
    const countChange = current.totalCount - previous.totalCount

    const amountChangePercent =
      previous.totalAmount > 0 ? (amountChange / previous.totalAmount) * 100 : 0

    const countChangePercent =
      previous.totalCount > 0 ? (countChange / previous.totalCount) * 100 : 0

    // 判断趋势
    let trend: 'up' | 'down' | 'stable' = 'stable'
    if (Math.abs(amountChangePercent) > 5) {
      trend = amountChangePercent > 0 ? 'up' : 'down'
    }

    return {
      currentPeriod: {
        totalAmount: current.totalAmount,
        totalCount: current.totalCount,
        avgAmount: current.totalCount > 0 ? current.totalAmount / current.totalCount : 0,
      },
      previousPeriod: {
        totalAmount: previous.totalAmount,
        totalCount: previous.totalCount,
        avgAmount: previous.totalCount > 0 ? previous.totalAmount / previous.totalCount : 0,
      },
      change: {
        amountChange,
        amountChangePercent: Math.round(amountChangePercent * 100) / 100,
        countChange,
        countChangePercent: Math.round(countChangePercent * 100) / 100,
      },
      trend,
    }
  }

  // ==================== PDF 导出数据准备 ====================

  /**
   * 获取 PDF 导出数据
   */
  async getPdfExportData(
    reportType: ReportType,
    params: {
      startDate?: string
      endDate?: string
      groupBy?: string
      customerId?: number
      supplierId?: number
      warehouseId?: number
    }
  ) {
    switch (reportType) {
      case 'sales':
        return this.salesReport({
          startDate: params.startDate || '',
          endDate: params.endDate || '',
          groupBy: params.groupBy,
          customerId: params.customerId,
        })
      case 'purchase':
        return this.purchaseReport({
          startDate: params.startDate || '',
          endDate: params.endDate || '',
          supplierId: params.supplierId,
        })
      case 'inventory':
        return this.inventoryReport({
          warehouseId: params.warehouseId,
        })
      case 'finance':
        return this.financeReport({
          startDate: params.startDate || '',
          endDate: params.endDate || '',
        })
      default:
        return null
    }
  }

  /**
   * 清除报表缓存
   */
  async clearReportCache(reportType?: ReportType) {
    if (reportType) {
      await this.cacheService.delPattern(`report:${reportType}:*`)
    } else {
      await this.cacheService.delPattern('report:*')
    }
  }
}
