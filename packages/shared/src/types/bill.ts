import type { BillType, BillStatus } from '../constants/bill-type'
import type { BillStatus as BillStatusType } from '../constants/bill-status'

/** 单据主表 */
export interface Bill {
  id: number
  billNo: string
  billType: BillType
  billDate: string
  customerId?: number
  supplierId?: number
  warehouseId?: number
  totalAmount: number
  discountAmount: number
  taxAmount: number
  finalAmount: number
  paidAmount: number
  deliveryDate?: string
  deliveryMethod?: string
  handler?: string
  department?: string
  status: BillStatusType
  submitUserId?: number
  submitAt?: string
  approveUserId?: number
  approveAt?: string
  cancelReason?: string
  aiGenerated: boolean
  aiContext?: Record<string, unknown>
  notes?: string
  attachments: unknown[]
  createdBy?: number
  createdAt: string
  updatedAt: string
  items?: BillItem[]
}

/** 单据明细 */
export interface BillItem {
  id: number
  billId: number
  lineNo: number
  productId: number
  qty: number
  unitId: number
  baseQty?: number
  lossRate: number
  actualQty?: number
  price: number
  costPrice?: number
  referencePrice?: number
  aiSuggestPrice?: number
  amount: number
  taxRate?: number
  taxAmount?: number
  warehouseId?: number
  batchNo?: string
  notes?: string
  sortOrder: number
  createdAt: string
}

/** 单据创建 DTO */
export interface BillCreateDTO {
  billType: BillType
  billDate: string
  customerId?: number
  supplierId?: number
  warehouseId?: number
  deliveryDate?: string
  deliveryMethod?: string
  handler?: string
  department?: string
  notes?: string
  items: Omit<BillItem, 'id' | 'billId' | 'createdAt' | 'amount' | 'taxAmount'>[]
}

/** 单据查询参数 */
export interface BillQueryDTO {
  billType?: BillType
  status?: BillStatusType
  customerId?: number
  supplierId?: number
  warehouseId?: number
  startDate?: string
  endDate?: string
  keyword?: string
  page: number
  pageSize: number
}
