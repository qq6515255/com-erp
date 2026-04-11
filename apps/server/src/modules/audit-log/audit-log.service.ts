import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
@Injectable()
export class AuditLogService {
  async findAll(params: { module?: string; userId?: number; page?: number; pageSize?: number }) {
    const userId = params.userId ? Number(params.userId) : undefined
    const page = Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 20
    const where: any = {}
    if (params.module) where.module = params.module
    if (userId) where.userId = userId
    const [list, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.auditLog.count({ where }),
    ])
    return { list, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
  }
  async create(data: any) {
    return prisma.auditLog.create({ data })
  }
}
