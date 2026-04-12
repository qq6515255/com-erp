import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common'
import { prisma } from '@dream-crm/database'
import { BillStatus, BillType } from '@dream-crm/shared'

// 审核后增加库存的单据类型
const INVENTORY_IN_TYPES: string[] = [
  BillType.PURCHASE_IN,
  BillType.STOCK_IN,
  BillType.STOCK_SURPLUS,
  BillType.SALES_RETURN,
  BillType.ASSEMBLY,
]
// 审核后减少库存的单据类型
const INVENTORY_OUT_TYPES: string[] = [
  BillType.DELIVERY,
  BillType.STOCK_OUT,
  BillType.STOCK_LOSS,
  BillType.PURCHASE_RETURN,
]

@Injectable()
export class BillService {
  async findAll(params: {
    billType?: string
    status?: string
    keyword?: string
    startDate?: string
    endDate?: string
    page?: string | number
    pageSize?: string | number
  }) {
    const { billType, status, keyword, startDate, endDate } = params
    const pageNum = Number(params.page) || 1
    const pageSizeNum = Number(params.pageSize) || 20
    const where: any = {}
    if (billType) where.billType = billType
    if (status) where.status = status
    if (keyword) {
      where.OR = [{ billNo: { contains: keyword } }, { handler: { contains: keyword } }]
    }
    if (startDate || endDate) {
      where.billDate = {}
      if (startDate) where.billDate.gte = new Date(startDate)
      if (endDate) where.billDate.lte = new Date(endDate)
    }
    const [list, total] = await Promise.all([
      prisma.bill.findMany({
        where,
        skip: (pageNum - 1) * pageSizeNum,
        take: pageSizeNum,
        include: {
          customer: { select: { id: true, name: true, code: true } },
          supplier: { select: { id: true, name: true, code: true } },
          warehouse: { select: { id: true, name: true, code: true } },
          items: {
            include: {
              product: { select: { id: true, name: true, code: true, spec: true } },
              unit: { select: { id: true, name: true, shortName: true } },
            },
          },
        },
        orderBy: { id: 'desc' },
      }),
      prisma.bill.count({ where }),
    ])
    return {
      list,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
      totalPages: Math.ceil(total / pageSizeNum),
    }
  }

  async getStats(params: { billType?: string; startDate?: string; endDate?: string }) {
    const { billType, startDate, endDate } = params
    const where: any = {
      status: { in: [BillStatus.SUBMITTED, BillStatus.APPROVED, BillStatus.COMPLETED] },
    }
    if (billType) where.billType = billType
    if (startDate || endDate) {
      where.billDate = {}
      if (startDate) where.billDate.gte = new Date(startDate)
      if (endDate) where.billDate.lte = new Date(endDate)
    }
    const [totalAmount, count] = await Promise.all([
      prisma.bill.aggregate({ where, _sum: { finalAmount: true } }),
      prisma.bill.count({ where }),
    ])
    return { totalAmount: totalAmount._sum.finalAmount || 0, count }
  }

  async findById(id: number) {
    const bill = await prisma.bill.findUnique({
      where: { id },
      include: {
        customer: true,
        supplier: true,
        warehouse: true,
        items: {
          include: {
            product: { include: { defaultUnit: true } },
            unit: true,
          },
          orderBy: { lineNo: 'asc' },
        },
        logs: { orderBy: { createdAt: 'desc' } },
      },
    })
    if (!bill) throw new NotFoundException('单据不存在')
    return bill
  }

  async create(dto: any, userId: number) {
    const billNo = await this.generateBillNo(dto.billType)

    // 计算金额
    let totalAmount = 0
    let taxAmount = 0
    for (const item of dto.items || []) {
      totalAmount += Number(item.amount) || 0
      taxAmount += Number(item.taxAmount) || 0
    }
    const finalAmount = totalAmount - (Number(dto.discountAmount) || 0) + taxAmount

    return prisma.bill.create({
      data: {
        billNo,
        billType: dto.billType,
        billDate: new Date(dto.billDate),
        customerId: dto.customerId,
        supplierId: dto.supplierId,
        warehouseId: dto.warehouseId,
        totalAmount,
        discountAmount: dto.discountAmount || 0,
        taxAmount,
        finalAmount,
        deliveryDate: dto.deliveryDate ? new Date(dto.deliveryDate) : null,
        deliveryMethod: dto.deliveryMethod,
        handler: dto.handler,
        department: dto.department,
        notes: dto.notes,
        createdBy: userId,
        status: BillStatus.DRAFT,
        items: {
          create: (dto.items || []).map((item: any) => ({
            lineNo: item.lineNo,
            productId: item.productId,
            qty: item.qty,
            unitId: item.unitId,
            baseQty: item.baseQty,
            lossRate: item.lossRate || 0,
            actualQty: item.actualQty,
            price: item.price,
            costPrice: item.costPrice,
            referencePrice: item.referencePrice,
            amount: item.amount,
            taxRate: item.taxRate,
            taxAmount: item.taxAmount,
            warehouseId: item.warehouseId,
            batchNo: item.batchNo,
            notes: item.notes,
            sortOrder: item.lineNo,
          })),
        },
        logs: {
          create: { action: 'CREATE', userId, detail: { message: '创建单据' } },
        },
      },
      include: {
        items: true,
        customer: true,
        supplier: true,
        warehouse: true,
      },
    })
  }

  async update(id: number, dto: any, userId: number) {
    const bill = await this.findBillOrThrow(id)

    // 只有草稿状态可以编辑
    if (bill.status !== BillStatus.DRAFT) {
      throw new BadRequestException('只有草稿状态的单据可以编辑')
    }

    // 计算金额
    let totalAmount = 0
    let taxAmount = 0
    for (const item of dto.items || []) {
      totalAmount += Number(item.amount) || 0
      taxAmount += Number(item.taxAmount) || 0
    }
    const finalAmount = totalAmount - (Number(dto.discountAmount) || 0) + taxAmount

    // 删除旧的明细，创建新的明细
    await prisma.billItem.deleteMany({ where: { billId: id } })

    return prisma.bill.update({
      where: { id },
      data: {
        billDate: dto.billDate ? new Date(dto.billDate) : undefined,
        customerId: dto.customerId,
        supplierId: dto.supplierId,
        warehouseId: dto.warehouseId,
        totalAmount,
        discountAmount: dto.discountAmount || 0,
        taxAmount,
        finalAmount,
        deliveryDate: dto.deliveryDate ? new Date(dto.deliveryDate) : null,
        deliveryMethod: dto.deliveryMethod,
        handler: dto.handler,
        department: dto.department,
        notes: dto.notes,
        items: {
          create: (dto.items || []).map((item: any) => ({
            lineNo: item.lineNo,
            productId: item.productId,
            qty: item.qty,
            unitId: item.unitId,
            baseQty: item.baseQty,
            lossRate: item.lossRate || 0,
            actualQty: item.actualQty,
            price: item.price,
            costPrice: item.costPrice,
            referencePrice: item.referencePrice,
            amount: item.amount,
            taxRate: item.taxRate,
            taxAmount: item.taxAmount,
            warehouseId: item.warehouseId,
            batchNo: item.batchNo,
            notes: item.notes,
            sortOrder: item.lineNo,
          })),
        },
        logs: {
          create: { action: 'UPDATE', userId, detail: { message: '修改单据' } },
        },
      },
      include: {
        items: true,
        customer: true,
        supplier: true,
        warehouse: true,
      },
    })
  }

  async submit(id: number, userId: number) {
    const bill = await this.findBillOrThrow(id)
    this.validateStatusTransition(bill.status, BillStatus.SUBMITTED)

    return prisma.bill.update({
      where: { id },
      data: {
        status: BillStatus.SUBMITTED,
        submitUserId: userId,
        submitAt: new Date(),
        logs: { create: { action: 'SUBMIT', userId, detail: { message: '提交单据' } } },
      },
    })
  }

  async approve(id: number, userId: number) {
    const bill = await this.findBillOrThrow(id)
    this.validateStatusTransition(bill.status, BillStatus.APPROVED)

    // 审核通过 → 触发库存变动和成本核算
    await this.processInventoryOnApprove(bill)

    return prisma.bill.update({
      where: { id },
      data: {
        status: BillStatus.APPROVED,
        approveUserId: userId,
        approveAt: new Date(),
        logs: {
          create: { action: 'APPROVE', userId, detail: { message: '审核通过，库存已更新' } },
        },
      },
    })
  }

  async cancel(id: number, reason?: string) {
    const bill = await this.findBillOrThrow(id)
    this.validateStatusTransition(bill.status, BillStatus.CANCELLED)

    // 如果已经审核通过，需要回滚库存
    if (bill.status === BillStatus.APPROVED) {
      await this.rollbackInventoryOnCancel(bill)
    }

    return prisma.bill.update({
      where: { id },
      data: {
        status: BillStatus.CANCELLED,
        cancelReason: reason,
        logs: { create: { action: 'CANCEL', detail: { message: '作废单据', reason } } },
      },
    })
  }

  // ============================================
  // 核心业务：审核触发库存变动 + 移动加权平均成本核算
  // ============================================

  private async processInventoryOnApprove(bill: any) {
    const items = await prisma.billItem.findMany({
      where: { billId: bill.id },
    })

    for (const item of items) {
      const warehouseId = item.warehouseId || bill.warehouseId
      if (!warehouseId) continue

      const isInventoryIn = INVENTORY_IN_TYPES.includes(bill.billType as string)
      const isInventoryOut = INVENTORY_OUT_TYPES.includes(bill.billType as string)

      if (!isInventoryIn && !isInventoryOut) continue

      const qty = Number(item.qty)
      const unitPrice = Number(item.price)

      // 获取当前库存记录
      let inventory = await prisma.inventory.findUnique({
        where: {
          productId_warehouseId_unitId: {
            productId: item.productId,
            warehouseId,
            unitId: item.unitId,
          },
        },
      })

      const beforeQty = inventory ? Number(inventory.qty) : 0
      const beforeCost = inventory ? Number(inventory.costPrice) : 0

      let afterQty: number
      let newCostPrice: number

      if (isInventoryIn) {
        // 入库：移动加权平均法计算新成本
        afterQty = beforeQty + qty
        if (afterQty > 0) {
          const beforeTotal = beforeQty * beforeCost
          const inTotal = qty * unitPrice
          newCostPrice = (beforeTotal + inTotal) / afterQty
        } else {
          newCostPrice = beforeCost
        }
      } else {
        // 出库：按当前成本价出库，成本价不变
        afterQty = beforeQty - qty
        newCostPrice = beforeCost

        if (afterQty < 0) {
          throw new BadRequestException(
            `商品ID=${item.productId} 在仓库ID=${warehouseId} 库存不足（当前: ${beforeQty}, 需出: ${qty}）`
          )
        }
      }

      // 更新/创建库存记录
      if (inventory) {
        inventory = await prisma.inventory.update({
          where: { id: inventory.id },
          data: {
            qty: afterQty,
            costPrice: newCostPrice,
            totalCost: afterQty * newCostPrice,
            availableQty: afterQty - Number(inventory.lockedQty),
            lastIoDate: new Date(),
          },
        })
      } else {
        inventory = await prisma.inventory.create({
          data: {
            productId: item.productId,
            warehouseId,
            unitId: item.unitId,
            qty: afterQty,
            costPrice: newCostPrice,
            totalCost: afterQty * newCostPrice,
            availableQty: afterQty,
            lockedQty: 0,
          },
        })
      }

      // 记录库存流水
      const ioType = isInventoryIn
        ? this.mapBillTypeToIOTypeIn(bill.billType)
        : this.mapBillTypeToIOTypeOut(bill.billType)

      await prisma.inventoryTransaction.create({
        data: {
          productId: item.productId,
          warehouseId,
          unitId: item.unitId,
          ioType,
          billId: bill.id,
          billNo: bill.billNo,
          quantity: isInventoryIn ? qty : -qty,
          unitPrice: isInventoryIn ? unitPrice : newCostPrice,
          totalAmount: (isInventoryIn ? qty : -qty) * (isInventoryIn ? unitPrice : newCostPrice),
          beforeQty,
          afterQty,
          operatorId: bill.approveUserId,
        },
      })

      // 记录成本变动（仅入库时需要）
      if (isInventoryIn && beforeCost !== newCostPrice) {
        await prisma.costRecord.create({
          data: {
            productId: item.productId,
            warehouseId,
            beforeCost,
            afterCost: newCostPrice,
            changeQty: qty,
            changeAmount: qty * unitPrice,
            sourceType: bill.billType,
            sourceId: bill.id,
            sourceNo: bill.billNo,
          },
        })
      }

      // 更新单据明细的成本价
      await prisma.billItem.update({
        where: { id: item.id },
        data: { costPrice: newCostPrice },
      })
    }
  }

  private async rollbackInventoryOnCancel(bill: any) {
    const items = await prisma.billItem.findMany({
      where: { billId: bill.id },
    })

    for (const item of items) {
      const warehouseId = item.warehouseId || bill.warehouseId
      if (!warehouseId) continue

      const isInventoryIn = INVENTORY_IN_TYPES.includes(bill.billType as string)
      const isInventoryOut = INVENTORY_OUT_TYPES.includes(bill.billType as string)
      if (!isInventoryIn && !isInventoryOut) continue

      const qty = Number(item.qty)

      const inventory = await prisma.inventory.findUnique({
        where: {
          productId_warehouseId_unitId: {
            productId: item.productId,
            warehouseId,
            unitId: item.unitId,
          },
        },
      })
      if (!inventory) continue

      const beforeQty = Number(inventory.qty)
      // 反向操作
      const afterQty = isInventoryIn ? beforeQty - qty : beforeQty + qty

      await prisma.inventory.update({
        where: { id: inventory.id },
        data: {
          qty: afterQty,
          totalCost: afterQty * Number(inventory.costPrice),
          availableQty: afterQty - Number(inventory.lockedQty),
        },
      })

      // 回滚流水
      await prisma.inventoryTransaction.create({
        data: {
          productId: item.productId,
          warehouseId,
          unitId: item.unitId,
          ioType: 'STOCK_MOVE_OUT', // 回滚标记
          billId: bill.id,
          billNo: bill.billNo,
          quantity: isInventoryIn ? -qty : qty,
          beforeQty,
          afterQty,
          notes: '作废单据回滚库存',
        },
      })
    }
  }

  // ============================================
  // 辅助方法
  // ============================================

  private async findBillOrThrow(id: number) {
    const bill = await prisma.bill.findUnique({ where: { id } })
    if (!bill) throw new NotFoundException('单据不存在')
    return bill
  }

  private validateStatusTransition(current: string, target: string) {
    const transitions: Record<string, string[]> = {
      [BillStatus.DRAFT]: [BillStatus.SUBMITTED, BillStatus.CANCELLED],
      [BillStatus.SUBMITTED]: [BillStatus.APPROVED, BillStatus.CANCELLED],
      [BillStatus.APPROVED]: [BillStatus.COMPLETED, BillStatus.CANCELLED],
      [BillStatus.COMPLETED]: [],
      [BillStatus.CANCELLED]: [],
    }
    const allowed = transitions[current] || []
    if (!allowed.includes(target)) {
      throw new BadRequestException(`单据状态不允许从 ${current} 转换为 ${target}`)
    }
  }

  private mapBillTypeToIOTypeIn(billType: string): string {
    const map: Record<string, string> = {
      PURCHASE_IN: 'PURCHASE_IN',
      STOCK_IN: 'STOCK_MOVE_IN',
      STOCK_SURPLUS: 'STOCK_SURPLUS',
      SALES_RETURN: 'SALES_RETURN',
      ASSEMBLY: 'ASSEMBLY_IN',
    }
    return map[billType] || 'PURCHASE_IN'
  }

  private mapBillTypeToIOTypeOut(billType: string): string {
    const map: Record<string, string> = {
      DELIVERY: 'SALES_OUT',
      STOCK_OUT: 'STOCK_MOVE_OUT',
      STOCK_LOSS: 'STOCK_LOSS',
      PURCHASE_RETURN: 'PURCHASE_RETURN',
    }
    return map[billType] || 'SALES_OUT'
  }

  private async generateBillNo(billType: string): Promise<string> {
    const rule = await prisma.billNoRule.findUnique({ where: { billType } })
    if (!rule) return `${billType}-${Date.now()}`

    const now = new Date()
    const dateStr = this.formatDateForBillNo(now, rule.dateFormat)
    const lastDate = rule.lastGenerated ? new Date(rule.lastGenerated) : null
    const needReset = this.shouldResetSequence(now, lastDate, rule.resetRule)

    const currentSeq = needReset ? 1 : rule.currentSeq + 1
    const seqStr = String(currentSeq).padStart(rule.seqLength, '0')

    await prisma.billNoRule.update({
      where: { billType },
      data: { currentSeq, lastGenerated: now },
    })

    return `${rule.prefix || ''}${dateStr}${seqStr}`
  }

  private formatDateForBillNo(date: Date, format: string): string {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    switch (format) {
      case 'YYYYMMDD':
        return `${y}${m}${d}`
      case 'YYYYMM':
        return `${y}${m}`
      case 'YYMMDD':
        return `${String(y).slice(2)}${m}${d}`
      default:
        return `${y}${m}${d}`
    }
  }

  private shouldResetSequence(now: Date, lastDate: Date | null, resetRule: string): boolean {
    if (!lastDate) return true
    switch (resetRule) {
      case 'DAILY':
        return now.toDateString() !== lastDate.toDateString()
      case 'MONTHLY':
        return (
          now.getMonth() !== lastDate.getMonth() || now.getFullYear() !== lastDate.getFullYear()
        )
      case 'YEARLY':
        return now.getFullYear() !== lastDate.getFullYear()
      case 'NEVER':
        return false
      default:
        return true
    }
  }
}
