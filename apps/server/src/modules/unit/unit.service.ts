import { Injectable, NotFoundException } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
import { CreateUnitDto, UpdateUnitDto, QueryUnitDto } from './dto/unit.dto'

@Injectable()
export class UnitService {
  /**
   * 获取单位列表（分页）
   */
  async findAll(query: QueryUnitDto) {
    const page = query.page || 1
    const pageSize = query.pageSize || 20
    const { search } = query

    // 构建查询条件
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {}
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { shortName: { contains: search, mode: 'insensitive' } },
      ]
    }

    const [list, total] = await Promise.all([
      prisma.unit.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      }),
      prisma.unit.count({ where }),
    ])

    return {
      list,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    }
  }

  /**
   * 获取单个单位
   */
  async findById(id: number) {
    const unit = await prisma.unit.findUnique({
      where: { id },
    })

    if (!unit) {
      throw new NotFoundException('单位不存在')
    }

    return unit
  }

  /**
   * 创建单位
   */
  async create(dto: CreateUnitDto) {
    return prisma.unit.create({
      data: {
        name: dto.name,
        shortName: dto.shortName,
        groupId: dto.groupId,
        sortOrder: dto.sortOrder ?? 0,
      },
    })
  }

  /**
   * 更新单位
   */
  async update(id: number, dto: UpdateUnitDto) {
    // 检查是否存在
    await this.findById(id)

    return prisma.unit.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.shortName !== undefined && { shortName: dto.shortName }),
        ...(dto.groupId !== undefined && { groupId: dto.groupId }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
        ...(dto.status !== undefined && { status: dto.status }),
      },
    })
  }

  /**
   * 删除单位（软删除，设置 status = false）
   */
  async remove(id: number) {
    // 检查是否存在
    await this.findById(id)

    return prisma.unit.update({
      where: { id },
      data: { status: false },
    })
  }
}
