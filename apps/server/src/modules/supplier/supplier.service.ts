import { Injectable } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
import type {
  ImportSupplierItemDto,
  ImportSuppliersResultDto,
  ImportSupplierResultItemDto,
} from './dto/import-supplier.dto'

@Injectable()
export class SupplierService {
  async findAll(params: { keyword?: string; page?: string | number; pageSize?: string | number }) {
    const { keyword, page = 1, pageSize = 20 } = params
    const pageNum = Number(page) || 1
    const pageSizeNum = Number(pageSize) || 20
    const where: any = {}
    if (keyword) {
      where.OR = [
        { name: { contains: keyword, mode: 'insensitive' } },
        { code: { contains: keyword } },
        { pinyin: { contains: keyword, mode: 'insensitive' } },
      ]
    }
    const [list, total] = await Promise.all([
      prisma.supplier.findMany({
        where,
        skip: (pageNum - 1) * pageSizeNum,
        take: pageSizeNum,
        orderBy: { id: 'desc' },
      }),
      prisma.supplier.count({ where }),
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
    return prisma.supplier.findUnique({ where: { id } })
  }
  async create(data: any) {
    return prisma.supplier.create({ data })
  }
  async update(id: number, data: any) {
    return prisma.supplier.update({ where: { id }, data })
  }
  async remove(id: number) {
    return prisma.supplier.update({ where: { id }, data: { status: false } })
  }

  async importSuppliers(
    items: ImportSupplierItemDto[],
    skipDuplicate = false
  ): Promise<ImportSuppliersResultDto> {
    const results: ImportSupplierResultItemDto[] = []
    let successCount = 0
    let failCount = 0

    // 检查现有供应商编码
    const existingCodes = await prisma.supplier.findMany({
      where: { code: { in: items.map((i) => i.code) } },
      select: { code: true },
    })
    const codeSet = new Set(existingCodes.map((s) => s.code))

    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      const row = i + 2 // Excel 行号从2开始（1是表头）

      try {
        // 检查编码是否已存在
        if (codeSet.has(item.code)) {
          if (skipDuplicate) {
            results.push({
              row,
              code: item.code,
              name: item.name,
              success: false,
              error: '编码已存在，已跳过',
            })
            failCount++
            continue
          } else {
            results.push({
              row,
              code: item.code,
              name: item.name,
              success: false,
              error: '供应商编码已存在',
            })
            failCount++
            continue
          }
        }

        // 创建供应商
        const supplier = await prisma.supplier.create({
          data: {
            code: item.code,
            name: item.name,
            shortName: item.shortName,
            contactPerson: item.contactPerson,
            phone: item.phone,
            mobile: item.mobile,
            address: item.address,
            area: item.area,
            bankName: item.bankName,
            bankAccount: item.bankAccount,
            notes: item.notes,
            status: true,
          },
        })

        results.push({
          row,
          code: item.code,
          name: item.name,
          success: true,
          supplierId: supplier.id,
        })
        successCount++
        codeSet.add(item.code)
      } catch (e: any) {
        results.push({
          row,
          code: item.code,
          name: item.name,
          success: false,
          error: e.message || '导入失败',
        })
        failCount++
      }
    }

    return { total: items.length, successCount, failCount, results }
  }
}
