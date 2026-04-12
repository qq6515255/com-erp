import { Injectable, NotFoundException } from '@nestjs/common'
import { prisma } from '@dream-crm/database'

@Injectable()
export class CategoryService {
  async findAll(params?: { keyword?: string; page?: string | number; pageSize?: string | number }) {
    const { keyword, page = 1, pageSize = 50 } = params || {}
    const pageNum = Number(page) || 1
    const pageSizeNum = Number(pageSize) || 50
    const where: any = {}
    if (keyword) {
      where.name = { contains: keyword, mode: 'insensitive' }
    }
    const [list, total] = await Promise.all([
      prisma.category.findMany({
        where,
        skip: (pageNum - 1) * pageSizeNum,
        take: pageSizeNum,
        include: { _count: { select: { products: true } } },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.category.count({ where }),
    ])
    return {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      list: list.map((c: any) => ({ ...c, productCount: c._count.products })),
      total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(total / pageSizeNum),
    }
  }

  async create(data: { name: string; sortOrder?: number }) {
    return prisma.category.create({ data })
  }

  async update(id: number, data: { name?: string; sortOrder?: number }) {
    const category = await prisma.category.findUnique({ where: { id } })
    if (!category) throw new NotFoundException('分类不存在')
    return prisma.category.update({ where: { id }, data })
  }

  async remove(id: number) {
    const category = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    })
    if (!category) throw new NotFoundException('分类不存在')
    if (category._count.products > 0) {
      throw new Error('该分类下还有商品，无法删除')
    }
    return prisma.category.delete({ where: { id } })
  }
}
