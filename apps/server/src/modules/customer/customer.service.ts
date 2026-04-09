import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'

@Injectable()
export class CustomerService {
  async findAll(params: { keyword?: string; page?: number; pageSize?: number }) {
    const { keyword, page = 1, pageSize = 20 } = params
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
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { category: true },
        orderBy: { id: 'desc' },
      }),
      prisma.customer.count({ where }),
    ])
    return { list, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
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
}
