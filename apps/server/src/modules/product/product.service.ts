import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'

@Injectable()
export class ProductService {
  async findAll(params: {
    keyword?: string
    categoryId?: number
    page?: number
    pageSize?: number
  }) {
    const { keyword, categoryId, page = 1, pageSize = 20 } = params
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

    const [list, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { category: true, defaultUnit: true, prices: true },
        orderBy: { id: 'desc' },
      }),
      prisma.product.count({ where }),
    ])
    return { list, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
  }

  async findById(id: number) {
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
  }

  async create(data: any) {
    return prisma.product.create({ data })
  }

  async update(id: number, data: any) {
    return prisma.product.update({ where: { id }, data })
  }

  async remove(id: number) {
    return prisma.product.update({ where: { id }, data: { status: false } })
  }
}
