import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { prisma } from '@dream-crm/database'

@Injectable()
export class RoleService {
  async findAll(params: { keyword?: string; page?: string | number; pageSize?: string | number }) {
    const { keyword } = params
    const pageNum = Number(params.page) || 1
    const pageSizeNum = Number(params.pageSize) || 20
    const where: any = {}
    if (keyword) {
      where.OR = [
        { name: { contains: keyword, mode: 'insensitive' } },
        { code: { contains: keyword } },
      ]
    }
    const [list, total] = await Promise.all([
      prisma.role.findMany({
        where,
        skip: (pageNum - 1) * pageSizeNum,
        take: pageSizeNum,
        include: {
          permissions: { include: { permission: true } },
          _count: { select: { users: true } },
        },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.role.count({ where }),
    ])
    return {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      list: list.map((r: any) => ({
        id: r.id,
        code: r.code,
        name: r.name,
        description: r.description,
        sortOrder: r.sortOrder,
        userCount: r._count.users,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        permissions: r.permissions.map((rp: any) => rp.permission),
      })),
      total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(total / pageSizeNum),
    }
  }

  async findById(id: number) {
    const role = await prisma.role.findUnique({
      where: { id },
      include: {
        permissions: { include: { permission: true } },
      },
    })
    if (!role) throw new NotFoundException('角色不存在')
    return {
      ...role,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      permissions: role.permissions.map((rp: any) => rp.permission),
    }
  }

  async create(data: {
    code: string
    name: string
    description?: string
    sortOrder?: number
    permissionIds?: number[]
  }) {
    const existing = await prisma.role.findUnique({ where: { code: data.code } })
    if (existing) throw new BadRequestException('角色编码已存在')

    return prisma.role.create({
      data: {
        code: data.code,
        name: data.name,
        description: data.description,
        sortOrder: data.sortOrder || 0,
        permissions: data.permissionIds
          ? { create: data.permissionIds.map((permissionId) => ({ permissionId })) }
          : undefined,
      },
      include: { permissions: { include: { permission: true } } },
    })
  }

  async update(
    id: number,
    data: { name?: string; description?: string; sortOrder?: number; permissionIds?: number[] }
  ) {
    const role = await prisma.role.findUnique({ where: { id } })
    if (!role) throw new NotFoundException('角色不存在')

    // 更新权限：先删后增
    if (data.permissionIds !== undefined) {
      await prisma.rolePermission.deleteMany({ where: { roleId: id } })
      if (data.permissionIds.length > 0) {
        await prisma.rolePermission.createMany({
          data: data.permissionIds.map((permissionId) => ({ roleId: id, permissionId })),
        })
      }
    }

    return prisma.role.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        sortOrder: data.sortOrder,
      },
      include: { permissions: { include: { permission: true } } },
    })
  }

  async remove(id: number) {
    const role = await prisma.role.findUnique({
      where: { id },
      include: { _count: { select: { users: true } } },
    })
    if (!role) throw new NotFoundException('角色不存在')
    if (role._count.users > 0) throw new BadRequestException('该角色下还有用户，无法删除')

    // 删除关联权限
    await prisma.rolePermission.deleteMany({ where: { roleId: id } })
    return prisma.role.delete({ where: { id } })
  }

  async getAllPermissions() {
    return prisma.permission.findMany({ orderBy: [{ module: 'asc' }, { code: 'asc' }] })
  }
}
