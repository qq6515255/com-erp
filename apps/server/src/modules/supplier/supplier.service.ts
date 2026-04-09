import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'

@Injectable()
export class SupplierService {
  async findAll(params: { keyword?: string; page?: number; pageSize?: number }) {
    const { keyword, page = 1, pageSize = 20 } = params
    const where: any = {}
    if (keyword) {
      where.OR = [
        { name: { contains: keyword, mode: 'insensitive' } },
        { code: { contains: keyword } },
        { pinyin: { contains: keyword, mode: 'insensitive' } },
      ]
    }
    const [list, total] = await Promise.all([
      prisma.supplier.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.supplier.count({ where }),
    ])
    return { list, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
  }
  async findById(id: number) {
    return prisma.supplier.findUnique({ where: { id } })
  }
  async create(data: any) {
    return prisma.supplier.create({ data })
  }
  async update(id: number, data: any) {
    return prisma.supplier.update({ where: { id }, data })
  }
  async remove(id: number) {
    return prisma.supplier.update({ where: { id }, data: { status: false } })
  }
}
