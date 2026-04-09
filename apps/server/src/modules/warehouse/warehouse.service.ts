import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
@Injectable()
export class WarehouseService {
  async findAll() {
    return prisma.warehouse.findMany({ where: { status: true }, orderBy: { id: 'asc' } })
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
}
