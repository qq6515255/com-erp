import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'

@Injectable()
export class DashboardService {
  async getOverview() {
    const today = new Date()
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
    const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1)

    const [
      totalProducts,
      totalCustomers,
      totalSuppliers,
      inventoryAlerts,
      monthSales,
      lastMonthSales,
      monthPurchase,
      monthPaymentsIn,
      monthPaymentsOut,
    ] = await Promise.all([
      prisma.product.count({ where: { status: true } }),
      prisma.customer.count({ where: { status: true } }),
      prisma.supplier.count({ where: { status: true } }),
      prisma.inventoryAlert.count({ where: { status: 'PENDING' } }),
      // 本月销售额
      prisma.bill.aggregate({
        where: {
          billType: { in: ['DELIVERY', 'SALES_ORDER'] },
          status: { in: ['SUBMITTED', 'APPROVED', 'COMPLETED'] },
          billDate: { gte: monthStart },
        },
        _sum: { finalAmount: true },
        _count: true,
      }),
      // 上月销售额
      prisma.bill.aggregate({
        where: {
          billType: { in: ['DELIVERY', 'SALES_ORDER'] },
          status: { in: ['SUBMITTED', 'APPROVED', 'COMPLETED'] },
          billDate: { gte: lastMonthStart, lt: monthStart },
        },
        _sum: { finalAmount: true },
      }),
      // 本月采购额
      prisma.bill.aggregate({
        where: {
          billType: { in: ['PURCHASE_IN', 'PURCHASE_ORDER'] },
          status: { in: ['SUBMITTED', 'APPROVED', 'COMPLETED'] },
          billDate: { gte: monthStart },
        },
        _sum: { finalAmount: true },
        _count: true,
      }),
      // 本月收款
      prisma.payment.aggregate({
        where: { paymentType: 'PAYMENT_IN', status: 'CONFIRMED', billDate: { gte: monthStart } },
        _sum: { totalAmount: true },
      }),
      // 本月付款
      prisma.payment.aggregate({
        where: { paymentType: 'PAYMENT_OUT', status: 'CONFIRMED', billDate: { gte: monthStart } },
        _sum: { totalAmount: true },
      }),
    ])

    // 近7天销售趋势
    const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    const recentSales = await prisma.bill.findMany({
      where: {
        billType: { in: ['DELIVERY', 'SALES_ORDER'] },
        status: { in: ['SUBMITTED', 'APPROVED', 'COMPLETED'] },
        billDate: { gte: sevenDaysAgo },
      },
      select: { billDate: true, finalAmount: true },
    })

    // 按日聚合
    const salesTrend = new Map<string, number>()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      salesTrend.set(key, 0)
    }
    for (const sale of recentSales) {
      const d = new Date(sale.billDate)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      if (salesTrend.has(key)) {
        salesTrend.set(key, (salesTrend.get(key) || 0) + Number(sale.finalAmount))
      }
    }

    // 计算环比增长率
    const monthSalesAmount = Number(monthSales._sum.finalAmount || 0)
    const lastMonthSalesAmount = Number(lastMonthSales._sum.finalAmount || 0)
    const salesGrowthRate =
      lastMonthSalesAmount > 0
        ? (((monthSalesAmount - lastMonthSalesAmount) / lastMonthSalesAmount) * 100).toFixed(1)
        : monthSalesAmount > 0
          ? '100.0'
          : '0.0'

    return {
      // 核心指标
      totalProducts,
      totalCustomers,
      totalSuppliers,
      inventoryAlerts,
      // 本月数据
      monthSalesAmount,
      monthSalesCount: monthSales._count,
      monthPurchaseAmount: Number(monthPurchase._sum.finalAmount || 0),
      monthPurchaseCount: monthPurchase._count,
      monthPaymentsIn: Number(monthPaymentsIn._sum.totalAmount || 0),
      monthPaymentsOut: Number(monthPaymentsOut._sum.totalAmount || 0),
      // 环比
      salesGrowthRate: `${salesGrowthRate}%`,
      // 趋势
      salesTrend: Array.from(salesTrend.entries()).map(([date, amount]) => ({ date, amount })),
    }
  }
}
