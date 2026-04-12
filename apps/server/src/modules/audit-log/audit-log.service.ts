import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
@Injectable()
export class AuditLogService {
  async findAll(params: {
    module?: string
    userId?: number
    page?: string | number
    pageSize?: string | number
  }) {
    const userId = params.userId ? Number(params.userId) : undefined
    const pageNum = Number(params.page) || 1
    const pageSizeNum = Number(params.pageSize) || 20
    const where: any = {}
    if (params.module) where.module = params.module
    if (userId) where.userId = userId
    const [list, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip: (pageNum - 1) * pageSizeNum,
        take: pageSizeNum,
        orderBy: { id: 'desc' },
      }),
      prisma.auditLog.count({ where }),
    ])
    return {
      list,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(total / pageSizeNum),
    }
  }
  async create(data: any) {
    return prisma.auditLog.create({ data })
  }
}
