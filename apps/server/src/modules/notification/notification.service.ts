import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
@Injectable()
export class NotificationService {
  async findByUser(userId: number, params: { isRead?: boolean; page?: number; pageSize?: number }) {
    const isRead = params.isRead !== undefined ? String(params.isRead) === 'true' : undefined
    const page = Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 20
    const where: any = { userId }
    if (isRead !== undefined) where.isRead = isRead
    const [list, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.notification.count({ where }),
    ])
    return { list, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
  }
  async markRead(id: number, _userId: number) {
    return prisma.notification.update({ where: { id }, data: { isRead: true, readAt: new Date() } })
  }
  async markAllRead(userId: number) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    })
  }
  async getUnreadCount(userId: number) {
    return prisma.notification.count({ where: { userId, isRead: false } })
  }
  async create(data: {
    userId: number
    type: string
    title: string
    content?: string
    link?: string
    extra?: any
  }) {
    return prisma.notification.create({ data })
  }
}
