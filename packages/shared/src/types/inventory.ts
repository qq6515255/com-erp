import type { InventoryIOType, AlertType } from '../constants/payment-type'

/** 仓库 */
export interface Warehouse {
  id: number
  code: string
  name: string
  typeId?: number
  address?: string
  manager?: string
  phone?: string
  maxCapacity?: number
  status: boolean
  createdAt: string
}

/** 实时库存 */
export interface Inventory {
  id: number
  productId: number
  warehouseId: number
  unitId: number
  qty: number
  costPrice?: number
  totalCost?: number
  availableQty: number
  lockedQty: number
  lastIoDate?: string
  updatedAt: string
  product?: import('./product').Product
  warehouse?: Warehouse
}

/** 库存流水 */
export interface InventoryTransaction {
  id: number
  productId: number
  warehouseId: number
  unitId: number
  ioType: InventoryIOType
  billId?: number
  billNo?: string
  quantity: number
  unitPrice?: number
  totalAmount?: number
  batchNo?: string
  beforeQty: number
  afterQty: number
  operatorId?: number
  notes?: string
  createdAt: string
}

/** 批次库存 */
export interface InventoryBatch {
  id: number
  productId: number
  warehouseId: number
  batchNo: string
  mfgDate?: string
  expDate?: string
  unitId: number
  qty: number
  costPrice?: number
  status: number
  createdAt: string
  updatedAt: string
}

/** 库存预警 */
export interface InventoryAlert {
  id: number
  productId: number
  warehouseId: number
  alertType: AlertType
  currentQty?: number
  safeQty?: number
  suggestAction?: string
  aiSuggestQty?: number
  status: string
  handledBy?: number
  handledAt?: string
  createdAt: string
}
