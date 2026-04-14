import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
@Injectable()
export class WarehouseService {
  async findAll(params?: { page?: number; pageSize?: number }) {
    const page = params?.page || 1
    const pageSize = params?.pageSize || 20

    const [list, total] = await Promise.all([
      prisma.warehouse.findMany({
        where: { status: true },
        orderBy: { id: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.warehouse.count({ where: { status: true } }),
    ])

    return {
      list,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    }
  }
  async findById(id: number) {
    return prisma.warehouse.findUnique({ where: { id } })
  }
  async create(data: any) {
    return prisma.warehouse.create({ data })
  }
  async update(id: number, data: any) {
    return prisma.warehouse.update({ where: { id }, data })
  }
  async remove(id: number) {
    return prisma.warehouse.update({ where: { id }, data: { status: false } })
  }
}
