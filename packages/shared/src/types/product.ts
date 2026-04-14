import type { PriceType } from '../constants/payment-type'

/** 商品 */
export interface Product {
  id: number
  code: string
  name: string
  shortName?: string
  pinyin?: string
  categoryId?: number
  spec?: string
  model?: string
  origin?: string
  barcode?: string
  defaultUnitId?: number
  purchaseUnitId?: number
  weight?: number
  minStock: number
  maxStock?: number
  status: boolean
  images: string[]
  extraFields: Record<string, unknown>
  notes?: string
  createdAt: string
  updatedAt: string
  prices?: ProductPrice[]
  category?: Category
}

/** 商品分类（树形） */
export interface Category {
  id: number
  code?: string
  name: string
  parentId?: number
  level: number
  sortOrder: number
  status: boolean
  createdAt: string
  updatedAt: string
  children?: Category[]
}

/** 计量单位 */
export interface Unit {
  id: number
  name: string
  shortName?: string
  groupId?: number
  sortOrder: number
  status: boolean
  createdAt: string
}

/** 单位换算 */
export interface UnitConversion {
  id: number
  productId: number
  fromUnitId: number
  toUnitId: number
  factor: number
  effectiveFrom?: string
  effectiveTo?: string
  batchNo?: string
  isDefault: boolean
  createdAt: string
}

/** 商品价格 */
export interface ProductPrice {
  id: number
  productId: number
  priceType: PriceType
  price: number
  minQuantity: number // 最低起订量
  isActive: boolean // 是否启用
  createdAt: string
  updatedAt: string
}

/** 商品查询参数 */
export interface ProductQueryDTO {
  keyword?: string
  categoryId?: number
  status?: boolean
  page: number
  pageSize: number
}
