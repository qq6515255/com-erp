import type { CustomerLevel } from '../constants/payment-type'

/** 客户 */
export interface Customer {
  id: number
  code: string
  name: string
  shortName?: string
  pinyin?: string
  categoryId?: number
  contactPerson?: string
  phone?: string
  mobile?: string
  address?: string
  area?: string
  level: CustomerLevel
  creditLimit?: number
  paymentDays: number
  taxRate?: number
  settlementType?: string
  notes?: string
  status: boolean
  createdAt: string
  updatedAt: string
  category?: CustomerCategory
  prices?: CustomerProductPrice[]
}

/** 客户分类 */
export interface CustomerCategory {
  id: number
  name: string
  discount?: number
  creditDays: number
  sortOrder: number
  status: boolean
  createdAt: string
}

/** 供应商 */
export interface Supplier {
  id: number
  code: string
  name: string
  shortName?: string
  pinyin?: string
  contactPerson?: string
  phone?: string
  mobile?: string
  address?: string
  area?: string
  bankName?: string
  bankAccount?: string
  rating: number
  cooperationFrom?: string
  notes?: string
  status: boolean
  createdAt: string
  updatedAt: string
}

/** 客户专属价格 */
export interface CustomerProductPrice {
  id: number
  customerId: number
  productId: number
  unitId?: number
  price: number
  lossRate: number
  factor?: number
  minQty?: number
  priceType: string
  effectiveFrom?: string
  effectiveTo?: string
  notes?: string
  createdAt: string
  updatedAt: string
}
