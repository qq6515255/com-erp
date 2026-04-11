/**
 * 数据导出工具
 * 使用 SheetJS (xlsx) 实现前端 Excel/CSV 导出
 */
import * as XLSX from 'xlsx'

interface ExportColumn {
  /** 字段名 */
  key: string
  /** 表头显示名 */
  header: string
  /** 可选的格式化函数 */
  formatter?: (value: any, row: any) => string | number
}

interface ExportOptions {
  /** 文件名（不含扩展名） */
  filename: string
  /** 列定义 */
  columns: ExportColumn[]
  /** 数据 */
  data: any[]
  /** 导出格式 */
  format?: 'xlsx' | 'csv'
  /** Sheet 名 */
  sheetName?: string
}

/**
 * 导出数据为 Excel/CSV 文件
 */
export function exportToFile(options: ExportOptions) {
  const { filename, columns, data, format = 'xlsx', sheetName = 'Sheet1' } = options

  // 构建表头
  const headers = columns.map((col) => col.header)

  // 构建数据行
  const rows = data.map((row) =>
    columns.map((col) => {
      const value = getNestedValue(row, col.key)
      return col.formatter ? col.formatter(value, row) : (value ?? '')
    })
  )

  // 创建工作表数据
  const wsData = [headers, ...rows]
  const ws = XLSX.utils.aoa_to_sheet(wsData)

  // 设置列宽
  ws['!cols'] = columns.map((col) => ({
    wch: Math.max(col.header.length * 2, 12),
  }))

  // 创建工作簿
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, sheetName)

  // 导出
  const ext = format === 'csv' ? '.csv' : '.xlsx'
  XLSX.writeFile(wb, `${filename}${ext}`)

  return true
}

/**
 * 获取嵌套属性值（如 "customer.name"）
 */
function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((acc, key) => acc?.[key], obj)
}

/**
 * 常用格式化函数
 */
export const formatters = {
  /** 金额格式化（2位小数） */
  amount: (value: any): number => {
    const num = typeof value === 'string' ? parseFloat(value) : Number(value)
    return isNaN(num) ? 0 : Math.round(num * 100) / 100
  },

  /** 日期格式化 */
  date: (value: any): string => {
    if (!value) return ''
    const d = new Date(value)
    if (isNaN(d.getTime())) return String(value)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  },

  /** 布尔格式化 */
  boolean: (value: any): string => (value ? '是' : '否'),

  /** 单据状态格式化 */
  billStatus: (value: any): string => {
    const map: Record<string, string> = {
      DRAFT: '草稿',
      SUBMITTED: '已提交',
      APPROVED: '已审核',
      COMPLETED: '已完成',
      CANCELLED: '已作废',
    }
    return map[value] || String(value)
  },

  /** 收付款状态格式化 */
  paymentStatus: (value: any): string => {
    const map: Record<string, string> = {
      PENDING: '待确认',
      CONFIRMED: '已确认',
      CANCELLED: '已作废',
    }
    return map[value] || String(value)
  },

  /** 收付款类型格式化 */
  paymentType: (value: any): string => {
    const map: Record<string, string> = {
      PAYMENT_IN: '收款',
      PAYMENT_OUT: '付款',
    }
    return map[value] || String(value)
  },
}

/**
 * 预定义的导出列配置
 */
export const exportColumns = {
  /** 商品列表 */
  product: [
    { key: 'code', header: '商品编码' },
    { key: 'name', header: '商品名称' },
    { key: 'category.name', header: '分类' },
    { key: 'spec', header: '规格' },
    { key: 'model', header: '型号' },
    { key: 'barcode', header: '条码' },
    { key: 'defaultUnit.name', header: '单位' },
    { key: 'minStock', header: '最低库存' },
    { key: 'maxStock', header: '最高库存' },
    { key: 'status', header: '状态', formatter: formatters.boolean },
  ],

  /** 客户列表 */
  customer: [
    { key: 'code', header: '客户编码' },
    { key: 'name', header: '客户名称' },
    { key: 'shortName', header: '简称' },
    { key: 'category.name', header: '分类' },
    { key: 'contactPerson', header: '联系人' },
    { key: 'phone', header: '电话' },
    { key: 'mobile', header: '手机' },
    { key: 'address', header: '地址' },
    { key: 'area', header: '区域' },
    { key: 'level', header: '等级' },
    { key: 'creditLimit', header: '信用额度', formatter: formatters.amount },
    { key: 'paymentDays', header: '账期(天)' },
  ],

  /** 供应商列表 */
  supplier: [
    { key: 'code', header: '供应商编码' },
    { key: 'name', header: '供应商名称' },
    { key: 'shortName', header: '简称' },
    { key: 'contactPerson', header: '联系人' },
    { key: 'phone', header: '电话' },
    { key: 'mobile', header: '手机' },
    { key: 'address', header: '地址' },
    { key: 'area', header: '区域' },
    { key: 'bankName', header: '开户银行' },
    { key: 'bankAccount', header: '银行账号' },
  ],

  /** 仓库列表 */
  warehouse: [
    { key: 'code', header: '仓库编码' },
    { key: 'name', header: '仓库名称' },
    { key: 'address', header: '地址' },
    { key: 'manager', header: '负责人' },
    { key: 'phone', header: '电话' },
    { key: 'status', header: '状态', formatter: formatters.boolean },
  ],

  /** 单据列表 */
  bill: [
    { key: 'billNo', header: '单据号' },
    { key: 'billDate', header: '日期', formatter: formatters.date },
    { key: 'customer.name', header: '客户' },
    { key: 'supplier.name', header: '供应商' },
    { key: 'warehouse.name', header: '仓库' },
    { key: 'finalAmount', header: '金额', formatter: formatters.amount },
    { key: 'status', header: '状态', formatter: formatters.billStatus },
    { key: 'handler', header: '经手人' },
    { key: 'notes', header: '备注' },
  ],

  /** 收付款列表 */
  payment: [
    { key: 'paymentNo', header: '收付款号' },
    { key: 'paymentType', header: '类型', formatter: formatters.paymentType },
    { key: 'customer.name', header: '客户' },
    { key: 'supplier.name', header: '供应商' },
    { key: 'totalAmount', header: '金额', formatter: formatters.amount },
    { key: 'billDate', header: '日期', formatter: formatters.date },
    { key: 'status', header: '状态', formatter: formatters.paymentStatus },
    { key: 'notes', header: '备注' },
  ],

  /** 库存列表 */
  inventory: [
    { key: 'product.code', header: '商品编码' },
    { key: 'product.name', header: '商品名称' },
    { key: 'warehouse.name', header: '仓库' },
    { key: 'unit.name', header: '单位' },
    { key: 'qty', header: '数量', formatter: formatters.amount },
    { key: 'costPrice', header: '成本价', formatter: formatters.amount },
    { key: 'totalCost', header: '总成本', formatter: formatters.amount },
  ],

  /** 销售报表 */
  salesReport: [
    { key: 'productName', header: '商品' },
    { key: 'quantity', header: '销售数量', formatter: formatters.amount },
    { key: 'amount', header: '销售金额', formatter: formatters.amount },
    { key: 'cost', header: '成本', formatter: formatters.amount },
    { key: 'profit', header: '利润', formatter: formatters.amount },
  ],

  /** 库存报表 */
  inventoryReport: [
    { key: 'productName', header: '商品' },
    { key: 'warehouseName', header: '仓库' },
    { key: 'quantity', header: '数量', formatter: formatters.amount },
    { key: 'unitCost', header: '单位成本', formatter: formatters.amount },
    { key: 'totalValue', header: '总价值', formatter: formatters.amount },
  ],

  /** 财务报表 */
  financeReport: [
    { key: 'label', header: '项目' },
    { key: 'value', header: '金额', formatter: formatters.amount },
  ],
}
