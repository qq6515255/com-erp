import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common'
import { prisma } from '@dream-crm/database'
import * as bcrypt from 'bcryptjs'

@Injectable()
export class UserService {
  async findAll(params: { keyword?: string; page?: string | number; pageSize?: string | number }) {
    const { keyword } = params
    const pageNum = Number(params.page) || 1
    const pageSizeNum = Number(params.pageSize) || 20
    const where: any = {}
    if (keyword) {
      where.OR = [
        { username: { contains: keyword, mode: 'insensitive' } },
        { realName: { contains: keyword, mode: 'insensitive' } },
        { phone: { contains: keyword } },
      ]
    }
    const [list, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip: (pageNum - 1) * pageSizeNum,
        take: pageSizeNum,
        select: {
          id: true,
          username: true,
          realName: true,
          phone: true,
          email: true,
          avatar: true,
          status: true,
          lastLoginAt: true,
          createdAt: true,
          roles: { include: { role: true } },
        },
        orderBy: { id: 'asc' },
      }),
      prisma.user.count({ where }),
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
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: { include: { permission: true } },
              },
            },
          },
        },
      },
    })
    if (!user) throw new NotFoundException('用户不存在')
    return user
  }

  async create(dto: {
    username: string
    password: string
    realName?: string
    phone?: string
    email?: string
    roleIds?: number[]
  }) {
    // 检查用户名是否重复
    const existing = await prisma.user.findUnique({ where: { username: dto.username } })
    if (existing) throw new BadRequestException('用户名已存在')

    const passwordHash = await bcrypt.hash(dto.password, 10)

    const user = await prisma.user.create({
      data: {
        username: dto.username,
        passwordHash,
        realName: dto.realName,
        phone: dto.phone,
        email: dto.email,
        roles: dto.roleIds ? { create: dto.roleIds.map((roleId) => ({ roleId })) } : undefined,
      },
      include: { roles: { include: { role: true } } },
    })

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _, ...result } = user
    return result
  }

  async update(
    id: number,
    dto: {
      realName?: string
      phone?: string
      email?: string
      avatar?: string
      status?: boolean
      roleIds?: number[]
    }
  ) {
    const user = await prisma.user.findUnique({ where: { id } })
    if (!user) throw new NotFoundException('用户不存在')

    // 如果更新角色，先删后增
    if (dto.roleIds !== undefined) {
      await prisma.userRole.deleteMany({ where: { userId: id } })
      if (dto.roleIds.length > 0) {
        await prisma.userRole.createMany({
          data: dto.roleIds.map((roleId) => ({ userId: id, roleId })),
        })
      }
    }

    return prisma.user.update({
      where: { id },
      data: {
        realName: dto.realName,
        phone: dto.phone,
        email: dto.email,
        avatar: dto.avatar,
        status: dto.status,
      },
      include: { roles: { include: { role: true } } },
    })
  }

  async remove(id: number) {
    const user = await prisma.user.findUnique({ where: { id } })
    if (!user) throw new NotFoundException('用户不存在')

    // 软删除
    return prisma.user.update({
      where: { id },
      data: { status: false },
    })
  }

  async changePassword(
    id: number,
    dto: { oldPassword: string; newPassword: string },
    currentUserId: number
  ) {
    if (id !== currentUserId) {
      throw new ForbiddenException('只能修改自己的密码')
    }

    const user = await prisma.user.findUnique({ where: { id } })
    if (!user) throw new NotFoundException('用户不存在')

    const isPasswordValid = await bcrypt.compare(dto.oldPassword, user.passwordHash)
    if (!isPasswordValid) throw new BadRequestException('旧密码不正确')

    const passwordHash = await bcrypt.hash(dto.newPassword, 10)
    return prisma.user.update({
      where: { id },
      data: { passwordHash },
    })
  }

  async resetPassword(id: number, newPassword: string) {
    const user = await prisma.user.findUnique({ where: { id } })
    if (!user) throw new NotFoundException('用户不存在')

    const passwordHash = await bcrypt.hash(newPassword, 10)
    return prisma.user.update({
      where: { id },
      data: { passwordHash },
    })
  }
}
