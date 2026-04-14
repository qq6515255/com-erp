import { Test, TestingModule } from '@nestjs/testing'
import { BadRequestException } from '@nestjs/common'
import { InventoryService } from './inventory.service'

// Mock prisma
jest.mock('@dream-crm/database', () => ({
  prisma: {
    inventory: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
      count: jest.fn(),
    },
    product: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
    inventoryTransaction: {
      findMany: jest.fn(),
      create: jest.fn(),
      count: jest.fn(),
    },
    inventoryAlert: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      count: jest.fn(),
    },
    $queryRaw: jest.fn(),
  },
}))

import { prisma } from '@dream-crm/database'

describe('InventoryService', () => {
  let service: InventoryService

  const mockInventory = {
    id: 1,
    productId: 1,
    warehouseId: 1,
    unitId: 1,
    qty: 100,
    costPrice: 10,
    totalCost: 1000,
    availableQty: 100,
    lockedQty: 0,
    product: { id: 1, name: '测试商品', code: 'P001', spec: '', minStock: 10 },
    warehouse: { id: 1, name: '主仓库', code: 'WH001' },
    unit: { id: 1, name: '个', shortName: '个' },
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [InventoryService],
    }).compile()

    service = module.get<InventoryService>(InventoryService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('findAll', () => {
    it('应该返回分页的库存列表', async () => {
      ;(prisma.inventory.findMany as jest.Mock).mockResolvedValue([mockInventory])
      ;(prisma.inventory.count as jest.Mock).mockResolvedValue(1)

      const result = await service.findAll({ page: 1, pageSize: 20 })

      expect(result.list).toHaveLength(1)
      expect(result.total).toBe(1)
    })

    it('应该支持按仓库筛选', async () => {
      ;(prisma.inventory.findMany as jest.Mock).mockResolvedValue([mockInventory])
      ;(prisma.inventory.count as jest.Mock).mockResolvedValue(1)

      await service.findAll({ warehouseId: 1 })

      expect(prisma.inventory.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ warehouseId: 1 }),
        })
      )
    })

    it('应该支持关键字搜索', async () => {
      ;(prisma.inventory.findMany as jest.Mock).mockResolvedValue([mockInventory])
      ;(prisma.inventory.count as jest.Mock).mockResolvedValue(1)

      await service.findAll({ keyword: '测试' })

      expect(prisma.inventory.findMany).toHaveBeenCalled()
    })
  })

  describe('getSummary', () => {
    it('应该返回按商品汇总的库存', async () => {
      ;(prisma.product.findMany as jest.Mock).mockResolvedValue([
        {
          id: 1,
          code: 'P001',
          name: '测试商品',
          spec: '',
          minStock: 10,
          defaultUnit: { name: '个', shortName: '个' },
          inventoryItems: [
            {
              qty: 100,
              costPrice: 10,
              totalCost: 1000,
              availableQty: 100,
              warehouse: { name: '主仓库' },
            },
          ],
        },
      ])
      ;(prisma.product.count as jest.Mock).mockResolvedValue(1)

      const result = await service.getSummary({})

      expect(result.list).toHaveLength(1)
      expect(result.list[0].totalQty).toBe(100)
    })
  })

  describe('getTransactions', () => {
    it('应该返回库存流水记录', async () => {
      ;(prisma.inventoryTransaction.findMany as jest.Mock).mockResolvedValue([
        { id: 1, productId: 1, warehouseId: 1, ioType: 'PURCHASE_IN', quantity: 10 },
      ])
      ;(prisma.inventoryTransaction.count as jest.Mock).mockResolvedValue(1)

      const result = await service.getTransactions({})

      expect(result.list).toHaveLength(1)
      expect(result.total).toBe(1)
    })
  })

  describe('getAlerts', () => {
    it('应该返回库存预警列表', async () => {
      ;(prisma.inventoryAlert.findMany as jest.Mock).mockResolvedValue([
        { id: 1, productId: 1, alertType: 'LOW_STOCK', status: 'PENDING' },
      ])
      ;(prisma.inventoryAlert.count as jest.Mock).mockResolvedValue(1)

      const result = await service.getAlerts({})

      expect(result.list).toHaveLength(1)
    })
  })

  describe('findByProduct', () => {
    it('应该返回指定商品的库存记录', async () => {
      ;(prisma.inventory.findMany as jest.Mock).mockResolvedValue([mockInventory])

      const result = await service.findByProduct(1)

      expect(result).toHaveLength(1)
      expect(prisma.inventory.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { productId: 1 } })
      )
    })
  })

  describe('adjust', () => {
    it('应该成功调整库存', async () => {
      ;(prisma.inventory.findUnique as jest.Mock).mockResolvedValue(mockInventory)
      ;(prisma.inventory.update as jest.Mock).mockResolvedValue({ ...mockInventory, qty: 110 })
      ;(prisma.inventoryTransaction.create as jest.Mock).mockResolvedValue({})

      await service.adjust(
        { productId: 1, warehouseId: 1, unitId: 1, adjustQty: 10, reason: '盘点调整' },
        1
      )

      expect(prisma.inventory.update).toHaveBeenCalled()
    })

    it('调整后库存为负数应该抛出异常', async () => {
      ;(prisma.inventory.findUnique as jest.Mock).mockResolvedValue(mockInventory)

      await expect(
        service.adjust(
          { productId: 1, warehouseId: 1, unitId: 1, adjustQty: -200, reason: '测试' },
          1
        )
      ).rejects.toThrow(BadRequestException)
    })

    it('新库存记录应该被创建', async () => {
      ;(prisma.inventory.findUnique as jest.Mock).mockResolvedValue(null)
      ;(prisma.inventory.create as jest.Mock).mockResolvedValue({ ...mockInventory, qty: 10 })
      ;(prisma.inventoryTransaction.create as jest.Mock).mockResolvedValue({})

      await service.adjust(
        { productId: 1, warehouseId: 1, unitId: 1, adjustQty: 10, reason: '初始入库' },
        1
      )

      expect(prisma.inventory.create).toHaveBeenCalled()
    })
  })

  describe('checkAndCreateAlerts', () => {
    it('应该检查并创建库存预警', async () => {
      ;(prisma.$queryRaw as jest.Mock).mockResolvedValue([
        { productId: 1, warehouseId: 1, qty: 5, minStock: 10 },
      ])
      ;(prisma.inventoryAlert.findFirst as jest.Mock).mockResolvedValue(null)
      ;(prisma.inventoryAlert.create as jest.Mock).mockResolvedValue({})

      const result = await service.checkAndCreateAlerts()

      expect(result.checked).toBe(1)
    })
  })
})
