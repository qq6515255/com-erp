// 权限点常量
export const PERMISSIONS = {
  // 商品
  PRODUCT_VIEW: 'product:view',
  PRODUCT_CREATE: 'product:create',
  PRODUCT_UPDATE: 'product:update',
  PRODUCT_DELETE: 'product:delete',
  PRODUCT_PRICE: 'product:price',

  // 客户
  CUSTOMER_VIEW: 'customer:view',
  CUSTOMER_VIEW_ALL: 'customer:view-all',
  CUSTOMER_CREATE: 'customer:create',
  CUSTOMER_UPDATE: 'customer:update',
  CUSTOMER_DELETE: 'customer:delete',

  // 供应商
  SUPPLIER_VIEW: 'supplier:view',
  SUPPLIER_CREATE: 'supplier:create',
  SUPPLIER_UPDATE: 'supplier:update',
  SUPPLIER_DELETE: 'supplier:delete',

  // 仓库
  WAREHOUSE_VIEW: 'warehouse:view',
  WAREHOUSE_MANAGE: 'warehouse:manage',

  // 库存
  INVENTORY_VIEW: 'inventory:view',
  INVENTORY_VIEW_ALL: 'inventory:view-all',
  INVENTORY_ADJUST: 'inventory:adjust',

  // 单据 - 采购
  PURCHASE_ORDER_VIEW: 'purchase-order:view',
  PURCHASE_ORDER_CREATE: 'purchase-order:create',
  PURCHASE_ORDER_APPROVE: 'purchase-order:approve',
  PURCHASE_IN_VIEW: 'purchase-in:view',
  PURCHASE_IN_CREATE: 'purchase-in:create',
  PURCHASE_RETURN_VIEW: 'purchase-return:view',
  PURCHASE_RETURN_CREATE: 'purchase-return:create',

  // 单据 - 销售
  SALES_ORDER_VIEW: 'sales-order:view',
  SALES_ORDER_CREATE: 'sales-order:create',
  SALES_ORDER_APPROVE: 'sales-order:approve',
  DELIVERY_VIEW: 'delivery:view',
  DELIVERY_CREATE: 'delivery:create',
  DELIVERY_VIEW_ALL: 'delivery:view-all',
  SALES_RETURN_VIEW: 'sales-return:view',
  SALES_RETURN_CREATE: 'sales-return:create',

  // 单据 - 通用操作
  BILL_REVERSE: 'bill:reverse', // 红冲（反审核）

  // 报价
  QUOTATION_VIEW: 'quotation:view',
  QUOTATION_CREATE: 'quotation:create',

  // 财务
  PAYMENT_VIEW: 'payment:view',
  PAYMENT_CREATE: 'payment:create',
  PAYMENT_APPROVE: 'payment:approve',
  PAYMENT_VIEW_ALL: 'payment:view-all',
  RECONCILIATION_VIEW: 'reconciliation:view',
  RECONCILIATION_CREATE: 'reconciliation:create',

  // 报表
  REPORT_SALES: 'report:sales',
  REPORT_PURCHASE: 'report:purchase',
  REPORT_INVENTORY: 'report:inventory',
  REPORT_FINANCE: 'report:finance',
  REPORT_PROFIT: 'report:profit',

  // AI
  AI_CHAT: 'ai:chat',
  AI_PRICE_SUGGEST: 'ai:price-suggest',

  // 系统
  USER_MANAGE: 'system:user-manage',
  ROLE_MANAGE: 'system:role-manage',
  CONFIG_MANAGE: 'system:config-manage',
  AUDIT_LOG_VIEW: 'system:audit-log',
  PRINT_TEMPLATE_MANAGE: 'system:print-template',
  DATA_IMPORT: 'system:data-import',
} as const

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]
