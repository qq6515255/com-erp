import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
@Injectable()
export class AuditLogService {
  async findAll(params: { module?: string; userId?: number; page?: number; pageSize?: number }) {
    const { module, userId, page = 1, pageSize = 20 } = params
    const where: any = {}
    if (module) where.module = module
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
