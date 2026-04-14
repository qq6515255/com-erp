import { Injectable, NotFoundException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { prisma } from '@dream-crm/database'
import { CreatePrintTemplateDto, UpdatePrintTemplateDto, QueryPrintTemplateDto } from './dto'

@Injectable()
export class PrintTemplateService {
  async findAll(params: QueryPrintTemplateDto) {
    const page = params.page || 1
    const pageSize = params.pageSize || 20
    const { keyword, billType, status } = params

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {}

    if (keyword) {
      where.name = { contains: keyword, mode: 'insensitive' }
    }
    if (billType) {
      where.billType = billType
    }
    if (status !== undefined) {
      where.status = status
    }

    const [list, total] = await Promise.all([
      prisma.printTemplate.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: [{ isDefault: 'desc' }, { id: 'desc' }],
      }),
      prisma.printTemplate.count({ where }),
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
    const template = await prisma.printTemplate.findUnique({
      where: { id },
    })

    if (!template) {
      throw new NotFoundException(`打印模板 #${id} 不存在`)
    }

    return template
  }

  async create(data: CreatePrintTemplateDto) {
    // 如果设置为默认模板，先取消该单据类型的其他默认模板
    if (data.isDefault) {
      await prisma.printTemplate.updateMany({
        where: {
          billType: data.billType,
          isDefault: true,
        },
        data: { isDefault: false },
      })
    }

    return prisma.printTemplate.create({
      data: {
        name: data.name,
        billType: data.billType,
        paperSize: data.paperSize || 'A4',
        orientation: data.orientation || 'portrait',
        content: data.content as Prisma.InputJsonValue,
        isDefault: data.isDefault ?? false,
        status: data.status ?? true,
      },
    })
  }

  async update(id: number, data: UpdatePrintTemplateDto) {
    // 检查模板是否存在
    const existing = await prisma.printTemplate.findUnique({ where: { id } })
    if (!existing) {
      throw new NotFoundException(`打印模板 #${id} 不存在`)
    }

    // 如果设置为默认模板，先取消该单据类型的其他默认模板
    if (data.isDefault) {
      await prisma.printTemplate.updateMany({
        where: {
          billType: data.billType || existing.billType,
          isDefault: true,
          id: { not: id },
        },
        data: { isDefault: false },
      })
    }

    return prisma.printTemplate.update({
      where: { id },
      data: {
        name: data.name,
        billType: data.billType,
        paperSize: data.paperSize,
        orientation: data.orientation,
        content: data.content as Prisma.InputJsonValue | undefined,
        isDefault: data.isDefault,
        status: data.status,
      },
    })
  }

  async remove(id: number) {
    // 检查模板是否存在
    const existing = await prisma.printTemplate.findUnique({ where: { id } })
    if (!existing) {
      throw new NotFoundException(`打印模板 #${id} 不存在`)
    }

    return prisma.printTemplate.delete({ where: { id } })
  }

  async setDefault(id: number) {
    // 检查模板是否存在
    const existing = await prisma.printTemplate.findUnique({ where: { id } })
    if (!existing) {
      throw new NotFoundException(`打印模板 #${id} 不存在`)
    }

    // 取消该单据类型的其他默认模板
    await prisma.printTemplate.updateMany({
      where: {
        billType: existing.billType,
        isDefault: true,
      },
      data: { isDefault: false },
    })

    // 设置当前模板为默认
    return prisma.printTemplate.update({
      where: { id },
      data: { isDefault: true },
    })
  }
}
