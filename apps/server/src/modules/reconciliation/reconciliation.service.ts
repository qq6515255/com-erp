import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'

@Injectable()
export class ReconciliationService {
  /**
   * 客户对账汇总
   * 显示每个客户的期初余额、本期发生、本期结算、期末余额
   */
  async getCustomerSummary(query: { keyword?: string; startDate?: string; endDate?: string }) {
    // 获取所有客户
    const customers = await prisma.customer.findMany({
      where: query.keyword
        ? {
            OR: [{ name: { contains: query.keyword } }, { code: { contains: query.keyword } }],
          }
        : undefined,
      select: {
        id: true,
        code: true,
        name: true,
      },
    })

    // 计算每个客户的对账数据
    const result = await Promise.all(
      customers.map(async (customer) => {
        // 获取该客户的所有销售单据
        const salesOrders = await prisma.bill.findMany({
          where: {
            customerId: customer.id,
            billType: { in: ['SALES_ORDER', 'SALES_RETURN', 'DELIVERY'] },
            status: 'APPROVED',
          },
          select: {
            totalAmount: true,
            paidAmount: true,
            createdAt: true,
          },
        })

        // 获取该客户的收付款记录
        const payments = await prisma.payment.findMany({
          where: {
            customerId: customer.id,
            status: 'CONFIRMED',
          },
          select: {
            totalAmount: true,
            createdAt: true,
          },
        })

        // 计算期初余额（简化：假设为0）
        const beginBalance = 0

        // 计算本期发生（销售金额 - 退货金额）
        const currentAmount = salesOrders.reduce((sum: number, order) => {
          if (
            order.createdAt >= new Date(query.startDate || '1970-01-01') &&
            order.createdAt <= new Date(query.endDate || '2999-12-31')
          ) {
            return sum + Number(order.totalAmount)
          }
          return sum
        }, 0)

        // 计算本期结算
        const currentSettle = payments.reduce((sum: number, payment) => {
          if (
            payment.createdAt >= new Date(query.startDate || '1970-01-01') &&
            payment.createdAt <= new Date(query.endDate || '2999-12-31')
          ) {
            return sum + Number(payment.totalAmount)
          }
          return sum
        }, 0)

        // 计算期末余额
        const endBalance = beginBalance + currentAmount - currentSettle

        return {
          id: customer.id,
          code: customer.code,
          name: customer.name,
          beginBalance,
          currentAmount,
          currentSettle,
          endBalance,
        }
      })
    )

    return result
  }

  /**
   * 供应商对账汇总
   * 显示每个供应商的期初余额、本期发生、本期结算、期末余额
   */
  async getSupplierSummary(query: { keyword?: string; startDate?: string; endDate?: string }) {
    // 获取所有供应商
    const suppliers = await prisma.supplier.findMany({
      where: query.keyword
        ? {
            OR: [{ name: { contains: query.keyword } }, { code: { contains: query.keyword } }],
          }
        : undefined,
      select: {
        id: true,
        code: true,
        name: true,
      },
    })

    // 计算每个供应商的对账数据
    const result = await Promise.all(
      suppliers.map(async (supplier) => {
        // 获取该供应商的所有采购单据
        const purchaseOrders = await prisma.bill.findMany({
          where: {
            supplierId: supplier.id,
            billType: { in: ['PURCHASE_ORDER', 'PURCHASE_RETURN', 'PURCHASE_IN'] },
            status: 'APPROVED',
          },
          select: {
            totalAmount: true,
            paidAmount: true,
            createdAt: true,
          },
        })

        // 获取该供应商的付款记录
        const payments = await prisma.payment.findMany({
          where: {
            supplierId: supplier.id,
            status: 'CONFIRMED',
          },
          select: {
            totalAmount: true,
            createdAt: true,
          },
        })

        // 计算期初余额（简化：假设为0）
        const beginBalance = 0

        // 计算本期发生（采购金额 - 退货金额）
        const currentAmount = purchaseOrders.reduce((sum: number, order) => {
          if (
            order.createdAt >= new Date(query.startDate || '1970-01-01') &&
            order.createdAt <= new Date(query.endDate || '2999-12-31')
          ) {
            return sum + Number(order.totalAmount)
          }
          return sum
        }, 0)

        // 计算本期结算
        const currentSettle = payments.reduce((sum: number, payment) => {
          if (
            payment.createdAt >= new Date(query.startDate || '1970-01-01') &&
            payment.createdAt <= new Date(query.endDate || '2999-12-31')
          ) {
            return sum + Number(payment.totalAmount)
          }
          return sum
        }, 0)

        // 计算期末余额
        const endBalance = beginBalance + currentAmount - currentSettle

        return {
          id: supplier.id,
          code: supplier.code,
          name: supplier.name,
          beginBalance,
          currentAmount,
          currentSettle,
          endBalance,
        }
      })
    )

    return result
  }

  /**
   * 对账明细
   * 显示指定客户或供应商的详细交易记录
   */
  async getDetail(query: {
    customerId?: number
    supplierId?: number
    startDate?: string
    endDate?: string
  }) {
    const startDate = query.startDate ? new Date(query.startDate) : new Date('1970-01-01')
    const endDate = query.endDate ? new Date(query.endDate) : new Date('2999-12-31')

    // 获取单据明细
    const bills = await prisma.bill.findMany({
      where: {
        customerId: query.customerId,
        supplierId: query.supplierId,
        status: 'APPROVED',
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        id: true,
        billNo: true,
        billType: true,
        totalAmount: true,
        paidAmount: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    })

    // 获取收付款明细
    const payments = await prisma.payment.findMany({
      where: {
        customerId: query.customerId,
        supplierId: query.supplierId,
        status: 'CONFIRMED',
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        id: true,
        paymentNo: true,
        totalAmount: true,
        paymentType: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    })

    // 合并并排序
    const result = [
      ...bills.map((bill) => ({
        type: 'bill' as const,
        id: bill.id,
        no: bill.billNo,
        billType: bill.billType,
        amount: Number(bill.totalAmount),
        paid: Number(bill.paidAmount),
        date: bill.createdAt,
      })),
      ...payments.map((payment) => ({
        type: 'payment' as const,
        id: payment.id,
        no: payment.paymentNo,
        paymentType: payment.paymentType,
        amount: Number(payment.totalAmount),
        date: payment.createdAt,
      })),
    ].sort((a, b) => a.date.getTime() - b.date.getTime())

    return result
  }
}
