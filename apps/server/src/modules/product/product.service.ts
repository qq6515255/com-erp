import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'

@Injectable()
export class ProductService {
  async findAll(params: {
    keyword?: string
    categoryId?: number
    page?: string | number
    pageSize?: string | number
    status?: boolean
  }) {
    const pageNum = Number(params.page) || 1
    const pageSizeNum = Number(params.pageSize) || 20
    const categoryId = params.categoryId ? Number(params.categoryId) : undefined
    const status = params.status !== undefined ? String(params.status) === 'true' : undefined
    const { keyword } = params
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
    if (status !== undefined) where.status = status

    const [list, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip: (pageNum - 1) * pageSizeNum,
        take: pageSizeNum,
        include: { category: true, defaultUnit: true, prices: true },
        orderBy: { id: 'desc' },
      }),
      prisma.product.count({ where }),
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
