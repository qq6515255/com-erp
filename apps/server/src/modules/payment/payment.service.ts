import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { prisma } from '@dream-crm/database'

@Injectable()
export class PaymentService {
  async findAll(params: any) {
    const { paymentType, status, keyword } = params
    const pageNum = Number(params.page) || 1
    const pageSizeNum = Number(params.pageSize) || 20
    const where: any = {}
    if (paymentType) where.paymentType = paymentType
    if (status) where.status = status
    if (keyword) {
      where.OR = [{ paymentNo: { contains: keyword } }]
    }
    const [list, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip: (pageNum - 1) * pageSizeNum,
        take: pageSizeNum,
        include: {
          customer: { select: { id: true, name: true, code: true } },
          supplier: { select: { id: true, name: true, code: true } },
          items: { include: { bill: { select: { id: true, billNo: true } } } },
        },
        orderBy: { id: 'desc' },
      }),
      prisma.payment.count({ where }),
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
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        customer: true,
        supplier: true,
        items: { include: { bill: true } },
      },
    })
    if (!payment) throw new NotFoundException('收付款单不存在')
    return payment
  }

  async create(dto: any) {
    // 生成收付款编号
    const prefix = dto.paymentType === 'PAYMENT_IN' ? 'SK' : 'FK'
    const now = new Date()
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`
    const count = await prisma.payment.count({
      where: {
        paymentType: dto.paymentType,
        createdAt: { gte: new Date(now.getFullYear(), now.getMonth(), 1) },
      },
    })
    const seq = String(count + 1).padStart(3, '0')
    const paymentNo = `${prefix}${dateStr}${seq}`

    return prisma.payment.create({
      data: {
        paymentNo,
        paymentType: dto.paymentType,
        paymentMode: dto.paymentMode,
        customerId: dto.customerId,
        supplierId: dto.supplierId,
        totalAmount: dto.totalAmount,
        billDate: new Date(dto.billDate),
        notes: dto.notes,
        createdBy: dto.createdBy,
        status: 'DRAFT',
        items: {
          create: (dto.items || []).map((item: any) => ({
            billId: item.billId,
            billNo: item.billNo,
            billAmount: item.billAmount,
            paidAmount: item.paidAmount,
            thisAmount: item.thisAmount,
            surplus: item.surplus,
            notes: item.notes,
          })),
        },
      },
      include: { items: true },
    })
  }

  async confirm(id: number, _userId: number) {
    const payment = await prisma.payment.findUnique({ where: { id } })
    if (!payment) throw new NotFoundException('收付款单不存在')
    if (payment.status !== 'DRAFT') throw new BadRequestException('只有草稿状态的收付款单可以确认')

    // 确认收付款 → 更新关联单据的已付金额
    const items = await prisma.paymentItem.findMany({ where: { paymentId: id } })
    for (const item of items) {
      if (item.billId) {
        const bill = await prisma.bill.findUnique({ where: { id: item.billId } })
        if (bill) {
          await prisma.bill.update({
            where: { id: bill.id },
            data: {
              paidAmount: Number(bill.paidAmount) + Number(item.thisAmount),
            },
          })
        }
      }
    }

    return prisma.payment.update({
      where: { id },
      data: { status: 'CONFIRMED' },
    })
  }

  async cancel(id: number) {
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: { items: true },
    })
    if (!payment) throw new NotFoundException('收付款单不存在')
    if (payment.status === 'CANCELLED') throw new BadRequestException('收付款单已作废')

    // 如果已确认，需要回滚关联单据的已付金额
    if (payment.status === 'CONFIRMED') {
      for (const item of payment.items) {
        if (item.billId) {
          const bill = await prisma.bill.findUnique({ where: { id: item.billId } })
          if (bill) {
            await prisma.bill.update({
              where: { id: bill.id },
              data: {
                paidAmount: Math.max(0, Number(bill.paidAmount) - Number(item.thisAmount)),
              },
            })
          }
        }
      }
    }

    return prisma.payment.update({
      where: { id },
      data: { status: 'CANCELLED' },
    })
  }
}
