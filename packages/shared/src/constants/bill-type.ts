// 单据类型枚举
export enum BillType {
  DELIVERY = 'DELIVERY', // 送货单
  PURCHASE_ORDER = 'PURCHASE_ORDER', // 采购订单
  PURCHASE_IN = 'PURCHASE_IN', // 采购入仓
  PURCHASE_RETURN = 'PURCHASE_RETURN', // 采购退货
  SALES_ORDER = 'SALES_ORDER', // 销售订单
  SALES_RETURN = 'SALES_RETURN', // 销售退货
  QUOTATION = 'QUOTATION', // 报价单
  SUPPLIER_QUOTE = 'SUPPLIER_QUOTE', // 供应商报价
  ASSEMBLY = 'ASSEMBLY', // 组装拆卸
  STOCK_SURPLUS = 'STOCK_SURPLUS', // 报溢单（盘盈）
  STOCK_LOSS = 'STOCK_LOSS', // 报损单（盘亏）
  STOCK_OUT = 'STOCK_OUT', // 出仓单（调拨出）
  STOCK_IN = 'STOCK_IN', // 入仓单（调拨入）
}

// 单据类型中文映射
export const BILL_TYPE_LABEL: Record<BillType, string> = {
  [BillType.DELIVERY]: '送货单',
  [BillType.PURCHASE_ORDER]: '采购订单',
  [BillType.PURCHASE_IN]: '采购入仓',
  [BillType.PURCHASE_RETURN]: '采购退货',
  [BillType.SALES_ORDER]: '销售订单',
  [BillType.SALES_RETURN]: '销售退货',
  [BillType.QUOTATION]: '报价单',
  [BillType.SUPPLIER_QUOTE]: '供应商报价',
  [BillType.ASSEMBLY]: '组装拆卸',
  [BillType.STOCK_SURPLUS]: '报溢单',
  [BillType.STOCK_LOSS]: '报损单',
  [BillType.STOCK_OUT]: '出仓单',
  [BillType.STOCK_IN]: '入仓单',
}

// 老系统单据类型映射（数据迁移用）
export const LEGACY_BILL_TYPE_MAP: Record<string, BillType> = {
  送货单: BillType.DELIVERY,
  采购入仓: BillType.PURCHASE_IN,
  销售订单: BillType.SALES_ORDER,
  采购订单: BillType.PURCHASE_ORDER,
  报价单: BillType.QUOTATION,
  采购退货: BillType.PURCHASE_RETURN,
  销售退货: BillType.SALES_RETURN,
  供应商报价: BillType.SUPPLIER_QUOTE,
  组装拆卸: BillType.ASSEMBLY,
  报溢单: BillType.STOCK_SURPLUS,
  出仓单: BillType.STOCK_OUT,
  入仓单: BillType.STOCK_IN,
}
