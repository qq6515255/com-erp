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

  /**
   * 红冲单据 - 创建冲销单据
   * 1. 检查单据状态必须为 APPROVED 或 COMPLETED
   * 2. 创建冲销单据（负数金额、反向库存）
   * 3. 标记原单据为 REVERSED 状态
   * 4. 记录操作日志
   */
  async reverse(id: number, userId: number) {
    const bill = await this.findById(id)

    // 状态检查：只有 APPROVED 或 COMPLETED 可以红冲
    if (bill.status !== BillStatus.APPROVED && bill.status !== BillStatus.COMPLETED) {
      throw new BadRequestException('只有已审核或已完成的单据可以红冲')
    }

    // 生成冲销单据单号
    const reverseBillNo = await this.generateBillNo(bill.billType as string)

    // 计算负数金额
    const totalAmount = -Number(bill.totalAmount)
    const taxAmount = -Number(bill.taxAmount)
    const discountAmount = -Number(bill.discountAmount)
    const finalAmount = -Number(bill.finalAmount)

    // 使用事务创建冲销单据和更新原单据状态
    const result = await prisma.$transaction(async (tx) => {
      // 创建冲销单据
      const reverseBill = await tx.bill.create({
        data: {
          billNo: reverseBillNo,
          billType: bill.billType,
          billDate: new Date(),
          customerId: bill.customerId,
          supplierId: bill.supplierId,
          warehouseId: bill.warehouseId,
          totalAmount,
          discountAmount,
          taxAmount,
          finalAmount,
          deliveryDate: null,
          deliveryMethod: bill.deliveryMethod,
          handler: bill.handler,
          department: bill.department,
          notes: `红冲单据：${bill.billNo}`,
          createdBy: userId,
          status: BillStatus.APPROVED, // 冲销单据直接为已审核状态
          approveUserId: userId,
          approveAt: new Date(),
          items: {
            create: bill.items.map((item: any) => ({
              lineNo: item.lineNo,
              productId: item.productId,
              qty: item.qty, // 数量保持正数，但库存逻辑是反向的
              unitId: item.unitId,
              baseQty: item.baseQty,
              lossRate: item.lossRate,
              actualQty: item.actualQty,
              price: item.price,
              costPrice: item.costPrice,
              referencePrice: item.referencePrice,
              amount: -Number(item.amount), // 负数金额
              taxRate: item.taxRate,
              taxAmount: item.taxAmount ? -Number(item.taxAmount) : null,
              warehouseId: item.warehouseId,
              batchNo: item.batchNo,
              notes: item.notes,
              sortOrder: item.lineNo,
            })),
          },
          logs: {
            create: {
              action: 'REVERSE_CREATE',
              userId,
              detail: { message: `红冲单据创建，原单据：${bill.billNo}`, originalBillId: id },
            },
          },
        },
        include: {
          items: true,
        },
      })

      // 处理反向库存变动
      await this.processInventoryOnReverse(reverseBill, tx)

      // 更新原单据状态为 REVERSED
      await tx.bill.update({
        where: { id },
        data: {
          status: BillStatus.REVERSED,
          logs: {
            create: {
              action: 'REVERSE',
              userId,
              detail: { message: '单据已红冲', reverseBillId: reverseBill.id, reverseBillNo },
            },
          },
        },
      })

      // 创建单据引用关联
      await tx.billReference.create({
        data: {
          sourceBillId: id,
          targetBillId: reverseBill.id,
          referenceType: 'REVERSE',
        },
      })

      return reverseBill
    })

    return result
  }

  /**
   * 红冲时处理反向库存变动
   */
  private async processInventoryOnReverse(bill: any, tx: any) {
    for (const item of bill.items) {
      const warehouseId = item.warehouseId || bill.warehouseId
      if (!warehouseId) continue

      const isInventoryIn = INVENTORY_IN_TYPES.includes(bill.billType as string)
      const isInventoryOut = INVENTORY_OUT_TYPES.includes(bill.billType as string)
      if (!isInventoryIn && !isInventoryOut) continue

      const qty = Number(item.qty)

      // 获取当前库存记录
      const inventory = await tx.inventory.findUnique({
        where: {
          productId_warehouseId_unitId: {
            productId: item.productId,
            warehouseId,
            unitId: item.unitId,
          },
        },
      })

      if (!inventory) {
        throw new BadRequestException(`商品ID=${item.productId} 在仓库ID=${warehouseId} 无库存记录`)
      }

      const beforeQty = Number(inventory.qty)
      const beforeCost = Number(inventory.costPrice)

      // 红冲是反向操作：入库类型变出库，出库类型变入库
      let afterQty: number
      if (isInventoryIn) {
        // 原入库，红冲变成出库
        afterQty = beforeQty - qty
        if (afterQty < 0) {
          throw new BadRequestException(
            `商品ID=${item.productId} 在仓库ID=${warehouseId} 库存不足，无法红冲（当前: ${beforeQty}, 需出: ${qty}）`
          )
        }
      } else {
        // 原出库，红冲变成入库
        afterQty = beforeQty + qty
      }

      // 更新库存记录
      await tx.inventory.update({
        where: { id: inventory.id },
        data: {
          qty: afterQty,
          totalCost: afterQty * beforeCost,
          availableQty: afterQty - Number(inventory.lockedQty),
          lastIoDate: new Date(),
        },
      })

      // 记录库存流水
      const ioType = isInventoryIn
        ? 'STOCK_MOVE_OUT' // 红冲入库类型 -> 出库
        : 'STOCK_MOVE_IN' // 红冲出库类型 -> 入库

      await tx.inventoryTransaction.create({
        data: {
          productId: item.productId,
          warehouseId,
          unitId: item.unitId,
          ioType,
          billId: bill.id,
          billNo: bill.billNo,
          quantity: isInventoryIn ? -qty : qty,
          unitPrice: beforeCost,
          totalAmount: (isInventoryIn ? -qty : qty) * beforeCost,
          beforeQty,
          afterQty,
          operatorId: bill.approveUserId,
          notes: '红冲单据',
        },
      })
    }
  }

  /**
   * 复制单据 - 创建新草稿单据
   * @param id 源单据ID
   * @param userId 操作用户ID
   * @param newBillType 可选的新单据类型（用于销售单→送货单等转换）
   */
  async copy(id: number, userId: number, newBillType?: string) {
    const sourceBill = await this.findById(id)

    // 生成新单号
    const billType = newBillType || sourceBill.billType
    const billNo = await this.generateBillNo(billType)

    // 复制明细
    const items = sourceBill.items.map((item: any) => ({
      lineNo: item.lineNo,
      productId: item.productId,
      qty: item.qty,
      unitId: item.unitId,
      baseQty: item.baseQty,
      lossRate: item.lossRate,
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
    }))

    // 计算金额
    let totalAmount = 0
    let taxAmount = 0
    for (const item of items) {
      totalAmount += Number(item.amount) || 0
      taxAmount += Number(item.taxAmount) || 0
    }
    const finalAmount = totalAmount - (Number(sourceBill.discountAmount) || 0) + taxAmount

    // 创建新单据
    return prisma.bill.create({
      data: {
        billNo,
        billType,
        billDate: new Date(),
        customerId: sourceBill.customerId,
        supplierId: sourceBill.supplierId,
        warehouseId: sourceBill.warehouseId,
        totalAmount,
        discountAmount: sourceBill.discountAmount || 0,
        taxAmount,
        finalAmount,
        deliveryDate: null,
        deliveryMethod: sourceBill.deliveryMethod,
        handler: sourceBill.handler,
        department: sourceBill.department,
        notes: `复制自: ${sourceBill.billNo}`,
        createdBy: userId,
        status: BillStatus.DRAFT,
        items: { create: items },
        logs: {
          create: {
            action: 'COPY',
            userId,
            detail: { message: `复制自单据 ${sourceBill.billNo}`, sourceBillId: id },
          },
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

  // ============================================
  // 批量操作
  // ============================================

  async batchSubmit(ids: number[], userId: number) {
    const results = { success: 0, failed: 0, errors: [] as Array<{ id: number; reason: string }> }

    for (const id of ids) {
      try {
        await this.submit(id, userId)
        results.success++
      } catch (error: any) {
        results.failed++
        results.errors.push({ id, reason: error.message || '提交失败' })
      }
    }

    return results
  }

  async batchApprove(ids: number[], userId: number) {
    const results = { success: 0, failed: 0, errors: [] as Array<{ id: number; reason: string }> }

    for (const id of ids) {
      try {
        await this.approve(id, userId)
        results.success++
      } catch (error: any) {
        results.failed++
        results.errors.push({ id, reason: error.message || '审核失败' })
      }
    }

    return results
  }

  async batchCancel(ids: number[], reason?: string) {
    const results = { success: 0, failed: 0, errors: [] as Array<{ id: number; reason: string }> }

    for (const id of ids) {
      try {
        await this.cancel(id, reason)
        results.success++
      } catch (error: any) {
        results.failed++
        results.errors.push({ id, reason: error.message || '作废失败' })
      }
    }

    return results
  }

  async batchDelete(ids: number[]) {
    const results = { success: 0, failed: 0, errors: [] as Array<{ id: number; reason: string }> }

    for (const id of ids) {
      try {
        const bill = await this.findBillOrThrow(id)

        // 只有草稿状态可以删除
        if (bill.status !== BillStatus.DRAFT) {
          throw new BadRequestException('只有草稿状态的单据可以删除')
        }

        // 删除明细和单据
        await prisma.billItem.deleteMany({ where: { billId: id } })
        await prisma.billLog.deleteMany({ where: { billId: id } })
        await prisma.bill.delete({ where: { id } })

        results.success++
      } catch (error: any) {
        results.failed++
        results.errors.push({ id, reason: error.message || '删除失败' })
      }
    }

    return results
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
      [BillStatus.APPROVED]: [BillStatus.COMPLETED, BillStatus.CANCELLED, BillStatus.REVERSED],
      [BillStatus.COMPLETED]: [BillStatus.REVERSED],
      [BillStatus.CANCELLED]: [],
      [BillStatus.REVERSED]: [],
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

  // ============================================
  // 单据引用链
  // ============================================

  /**
   * 添加单据引用关联
   * @param sourceBillId 源单据ID（被引用的单据）
   * @param targetBillId 目标单据ID（引用其他单据的单据）
   * @param referenceType 引用类型：DERIVED（派生）/ RELATED（关联）
   */
  async addReference(sourceBillId: number, targetBillId: number, referenceType: string) {
    // 检查两个单据是否存在
    const [sourceBill, targetBill] = await Promise.all([
      prisma.bill.findUnique({ where: { id: sourceBillId } }),
      prisma.bill.findUnique({ where: { id: targetBillId } }),
    ])
    if (!sourceBill) throw new NotFoundException('源单据不存在')
    if (!targetBill) throw new NotFoundException('目标单据不存在')

    // 检查是否已存在引用
    const existing = await prisma.billReference.findUnique({
      where: {
        sourceBillId_targetBillId: { sourceBillId, targetBillId },
      },
    })
    if (existing) {
      throw new BadRequestException('该引用关联已存在')
    }

    // 防止自引用
    if (sourceBillId === targetBillId) {
      throw new BadRequestException('单据不能引用自身')
    }

    return prisma.billReference.create({
      data: {
        sourceBillId,
        targetBillId,
        referenceType,
      },
      include: {
        sourceBill: { select: { id: true, billNo: true, billType: true } },
        targetBill: { select: { id: true, billNo: true, billType: true } },
      },
    })
  }

  /**
   * 获取单据引用链（该单据引用了哪些其他单据）
   * @param billId 单据ID
   */
  async getReferences(billId: number) {
    // 验证单据存在
    await this.findBillOrThrow(billId)

    const references = await prisma.billReference.findMany({
      where: { targetBillId: billId },
      include: {
        sourceBill: {
          select: {
            id: true,
            billNo: true,
            billType: true,
            billDate: true,
            status: true,
            finalAmount: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return references.map((ref) => ({
      id: ref.id,
      referenceType: ref.referenceType,
      createdAt: ref.createdAt,
      bill: ref.sourceBill,
    }))
  }

  /**
   * 获取被引用的单据列表（哪些单据引用了该单据）
   * @param billId 单据ID
   */
  async getReferencedBy(billId: number) {
    // 验证单据存在
    await this.findBillOrThrow(billId)

    const referencedBy = await prisma.billReference.findMany({
      where: { sourceBillId: billId },
      include: {
        targetBill: {
          select: {
            id: true,
            billNo: true,
            billType: true,
            billDate: true,
            status: true,
            finalAmount: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return referencedBy.map((ref) => ({
      id: ref.id,
      referenceType: ref.referenceType,
      createdAt: ref.createdAt,
      bill: ref.targetBill,
    }))
  }
}
