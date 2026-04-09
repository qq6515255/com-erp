import type { PaymentType, PaymentStatus } from '../constants/payment-type'

/** 收付款单 */
export interface Payment {
  id: number
  paymentNo: string
  paymentType: PaymentType
  paymentMode?: string
  customerId?: number
  supplierId?: number
  totalAmount: number
  billDate: string
  status: PaymentStatus
  notes?: string
  createdBy?: number
  createdAt: string
  updatedAt: string
  items?: PaymentItem[]
}

/** 收付款明细 */
export interface PaymentItem {
  id: number
  paymentId: number
  billId?: number
  billNo?: string
  billAmount?: number
  paidAmount?: number
  thisAmount: number
  surplus?: number
  notes?: string
  createdAt: string
}

/** 资金账户 */
export interface FinanceAccount {
  id: number
  code: string
  name: string
  type: string
  balance: number
  status: boolean
  createdAt: string
}

/** 对账单 */
export interface Reconciliation {
  id: number
  reconNo: string
  reconType: 'CUSTOMER' | 'SUPPLIER'
  partnerId: number
  periodStart: string
  periodEnd: string
  beginBalance: number
  debitAmount: number
  creditAmount: number
  endBalance: number
  status: string
  confirmedBy?: number
  confirmedAt?: string
  notes?: string
  createdBy?: number
  createdAt: string
  updatedAt: string
  items?: ReconciliationItem[]
}

/** 对账明细 */
export interface ReconciliationItem {
  id: number
  reconciliationId: number
  sourceType: string
  sourceId: number
  sourceNo?: string
  billDate: string
  amount: number
  settledAmount: number
  unsettledAmount: number
  notes?: string
  createdAt: string
}
