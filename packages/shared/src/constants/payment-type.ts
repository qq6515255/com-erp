// 收付款类型
export enum PaymentType {
  PAYMENT_IN = 'PAYMENT_IN', // 收款
  PAYMENT_OUT = 'PAYMENT_OUT', // 付款
}

export const PAYMENT_TYPE_LABEL: Record<PaymentType, string> = {
  [PaymentType.PAYMENT_IN]: '收款',
  [PaymentType.PAYMENT_OUT]: '付款',
}

// 收付款状态
export enum PaymentStatus {
  DRAFT = 'DRAFT',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
}

// 价格类型 - 与 Prisma schema 保持一致
export enum PriceType {
  RETAIL = 'RETAIL', // 零售价
  WHOLESALE = 'WHOLESALE', // 批发价
  MEMBER = 'MEMBER', // 会员价
  VIP = 'VIP', // VIP价
  CUSTOM = 'CUSTOM', // 自定义
}

// 价格类型标签
export const PRICE_TYPE_LABEL: Record<PriceType, string> = {
  [PriceType.RETAIL]: '零售价',
  [PriceType.WHOLESALE]: '批发价',
  [PriceType.MEMBER]: '会员价',
  [PriceType.VIP]: 'VIP价',
  [PriceType.CUSTOM]: '自定义',
}

// 客户等级
export enum CustomerLevel {
  NORMAL = 'NORMAL',
  VIP = 'VIP',
  WHOLESALE = 'WHOLESALE',
  STRATEGIC = 'STRATEGIC',
}

// 库存流水类型
export enum InventoryIOType {
  PURCHASE_IN = 'PURCHASE_IN',
  PURCHASE_RETURN = 'PURCHASE_RETURN',
  SALES_OUT = 'SALES_OUT',
  SALES_RETURN = 'SALES_RETURN',
  STOCK_MOVE_IN = 'STOCK_MOVE_IN',
  STOCK_MOVE_OUT = 'STOCK_MOVE_OUT',
  ASSEMBLY_IN = 'ASSEMBLY_IN',
  ASSEMBLY_OUT = 'ASSEMBLY_OUT',
  STOCK_SURPLUS = 'STOCK_SURPLUS',
  STOCK_LOSS = 'STOCK_LOSS',
  INITIAL = 'INITIAL',
}

// 库存预警类型
export enum AlertType {
  LOW_STOCK = 'LOW_STOCK', // 库存不足
  OVERSTOCK = 'OVERSTOCK', // 库存过多
  EXPIRING = 'EXPIRING', // 即将过期
  STALE = 'STALE', // 呆滞库存
}

// 通知类型
export enum NotificationType {
  INVENTORY_ALERT = 'INVENTORY_ALERT',
  PAYMENT_REMINDER = 'PAYMENT_REMINDER',
  APPROVAL_REQUIRED = 'APPROVAL_REQUIRED',
  BILL_STATUS_CHANGE = 'BILL_STATUS_CHANGE',
  SYSTEM = 'SYSTEM',
}

// 通知渠道
export enum NotificationChannel {
  IN_APP = 'IN_APP',
  WECHAT = 'WECHAT',
  SMS = 'SMS',
}
