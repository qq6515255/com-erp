import { Test, TestingModule } from '@nestjs/testing'
import { BadRequestException, NotFoundException } from '@nestjs/common'
import { BillService } from './bill.service'
import { BillStatus, BillType } from '@dream-crm/shared'

// Mock prisma
jest.mock('@dream-crm/database', () => ({
  prisma: {
    bill: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
      aggregate: jest.fn(),
    },
    billItem: {
      findMany: jest.fn(),
      deleteMany: jest.fn(),
      update: jest.fn(),
    },
    inventory: {
      findUnique: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
    },
    inventoryTransaction: {
      create: jest.fn(),
    },
    costRecord: {
      create: jest.fn(),
    },
    billNoRule: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}))

import { prisma } from '@dream-crm/database'

describe('BillService', () => {
  let service: BillService

  const mockBill = {
    id: 1,
    billNo: 'PO-20260413-001',
    billType: BillType.PURCHASE_IN,
    billDate: new Date(),
    status: BillStatus.DRAFT,
    totalAmount: 1000,
    discountAmount: 0,
    taxAmount: 0,
    finalAmount: 1000,
    customerId: null,
    supplierId: 1,
    warehouseId: 1,
    items: [],
    logs: [],
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BillService],
    }).compile()

    service = module.get<BillService>(BillService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('findAll', () => {
    it('应该返回分页的单据列表', async () => {
      ;(prisma.bill.findMany as jest.Mock).mockResolvedValue([mockBill])
      ;(prisma.bill.count as jest.Mock).mockResolvedValue(1)

      const result = await service.findAll({ page: 1, pageSize: 20 })

      expect(result.list).toHaveLength(1)
      expect(result.total).toBe(1)
      expect(result.page).toBe(1)
    })

    it('应该支持按单据类型筛选', async () => {
      ;(prisma.bill.findMany as jest.Mock).mockResolvedValue([mockBill])
      ;(prisma.bill.count as jest.Mock).mockResolvedValue(1)

      await service.findAll({ billType: BillType.PURCHASE_IN })

      expect(prisma.bill.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ billType: BillType.PURCHASE_IN }),
        })
      )
    })
  })

  describe('findById', () => {
    it('应该返回单据详情', async () => {
      ;(prisma.bill.findUnique as jest.Mock).mockResolvedValue(mockBill)

      const result = await service.findById(1)

      expect(result).toEqual(mockBill)
    })

    it('单据不存在时应该抛出 NotFoundException', async () => {
      ;(prisma.bill.findUnique as jest.Mock).mockResolvedValue(null)

      await expect(service.findById(999)).rejects.toThrow(NotFoundException)
    })
  })

  describe('create', () => {
    it('应该成功创建单据', async () => {
      const dto = {
        billType: BillType.PURCHASE_IN,
        billDate: '2026-04-13',
        supplierId: 1,
        warehouseId: 1,
        items: [{ lineNo: 1, productId: 1, qty: 10, price: 100, amount: 1000 }],
      }

      ;(prisma.billNoRule.findUnique as jest.Mock).mockResolvedValue({
        billType: BillType.PURCHASE_IN,
        prefix: 'PO-',
        dateFormat: 'YYYYMMDD',
        seqLength: 3,
        currentSeq: 0,
        resetRule: 'DAILY',
      })
      ;(prisma.billNoRule.update as jest.Mock).mockResolvedValue({})
      ;(prisma.bill.create as jest.Mock).mockResolvedValue(mockBill)

      const result = await service.create(dto, 1)

      expect(result).toBeDefined()
    })
  })

  describe('submit', () => {
    it('应该成功提交草稿单据', async () => {
      ;(prisma.bill.findUnique as jest.Mock).mockResolvedValue(mockBill)
      ;(prisma.bill.update as jest.Mock).mockResolvedValue({
        ...mockBill,
        status: BillStatus.SUBMITTED,
      })

      await service.submit(1, 1)

      expect(prisma.bill.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: BillStatus.SUBMITTED }),
        })
      )
    })

    it('非草稿状态提交应该抛出异常', async () => {
      ;(prisma.bill.findUnique as jest.Mock).mockResolvedValue({
        ...mockBill,
        status: BillStatus.SUBMITTED,
      })

      await expect(service.submit(1, 1)).rejects.toThrow(BadRequestException)
    })
  })

  describe('cancel', () => {
    it('应该成功作废草稿单据', async () => {
      ;(prisma.bill.findUnique as jest.Mock).mockResolvedValue(mockBill)
      ;(prisma.bill.update as jest.Mock).mockResolvedValue({
        ...mockBill,
        status: BillStatus.CANCELLED,
      })

      await service.cancel(1, '测试作废')

      expect(prisma.bill.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: BillStatus.CANCELLED }),
        })
      )
    })

    it('已完成单据不能作废', async () => {
      ;(prisma.bill.findUnique as jest.Mock).mockResolvedValue({
        ...mockBill,
        status: BillStatus.COMPLETED,
      })

      await expect(service.cancel(1)).rejects.toThrow(BadRequestException)
    })
  })

  describe('getStats', () => {
    it('应该返回单据统计', async () => {
      ;(prisma.bill.aggregate as jest.Mock).mockResolvedValue({ _sum: { finalAmount: 10000 } })
      ;(prisma.bill.count as jest.Mock).mockResolvedValue(5)

      const result = await service.getStats({})

      expect(result.totalAmount).toBe(10000)
      expect(result.count).toBe(5)
    })
  })
})
