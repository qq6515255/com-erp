import { useApiFetch } from '@/composables/use-fetch'

// 响应类型
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

// 分页响应
export interface PagedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// 统一获取 apiFetch 实例
const { apiFetch } = useApiFetch()

// 认证 API
export const authApi = {
  login: async (data: { username: string; password: string }) => {
    return apiFetch<ApiResponse<{ accessToken: string; refreshToken: string; user: any }>>('/auth/login', {
      method: 'POST',
      body: data,
    })
  },
  refresh: async (refreshToken: string) => {
    return apiFetch<ApiResponse<{ accessToken: string; refreshToken?: string }>>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
    })
  },
  logout: async () => {
    return apiFetch<ApiResponse>('/auth/logout', { method: 'POST' })
  },
  me: async () => {
    return apiFetch<ApiResponse<any>>('/auth/me')
  },
}

// 商品 API
export const productApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/products', { params })
  },
  detail: async (id: number) => {
    return apiFetch<ApiResponse<any>>(`/products/${id}`)
  },
  create: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/products', { method: 'POST', body: data })
  },
  update: async (id: number, data: any) => {
    return apiFetch<ApiResponse<any>>(`/products/${id}`, { method: 'PUT', body: data })
  },
  delete: async (id: number) => {
    return apiFetch<ApiResponse>(`/products/${id}`, { method: 'DELETE' })
  },
  import: async (items: any[], skipDuplicate?: boolean) => {
    return apiFetch<ApiResponse<any>>('/products/import', { method: 'POST', body: { items, skipDuplicate } })
  },
  getImportTemplate: async () => {
    return apiFetch<ApiResponse<any>>('/products/import/template')
  },
  findByBarcode: async (barcode: string) => {
    return apiFetch<ApiResponse<any>>(`/products/barcode/${barcode}`)
  },
  // 价格管理
  getPrices: async (productId: number) => {
    return apiFetch<ApiResponse<any[]>>(`/products/${productId}/prices`)
  },
  addPrice: async (productId: number, data: { priceType: string; price: number; minQuantity?: number; isActive?: boolean }) => {
    return apiFetch<ApiResponse<any>>(`/products/${productId}/prices`, { method: 'POST', body: data })
  },
  updatePrice: async (productId: number, priceId: number, data: { price?: number; minQuantity?: number; isActive?: boolean }) => {
    return apiFetch<ApiResponse<any>>(`/products/${productId}/prices/${priceId}`, { method: 'PUT', body: data })
  },
  removePrice: async (productId: number, priceId: number) => {
    return apiFetch<ApiResponse>(`/products/${productId}/prices/${priceId}`, { method: 'DELETE' })
  },
}

// 分类 API
export const categoryApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/categories', { params })
  },
  create: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/categories', { method: 'POST', body: data })
  },
  update: async (id: number, data: any) => {
    return apiFetch<ApiResponse<any>>(`/categories/${id}`, { method: 'PUT', body: data })
  },
  delete: async (id: number) => {
    return apiFetch<ApiResponse>(`/categories/${id}`, { method: 'DELETE' })
  },
}

// 客户 API
export const customerApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/customers', { params })
  },
  detail: async (id: number) => {
    return apiFetch<ApiResponse<any>>(`/customers/${id}`)
  },
  create: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/customers', { method: 'POST', body: data })
  },
  update: async (id: number, data: any) => {
    return apiFetch<ApiResponse<any>>(`/customers/${id}`, { method: 'PUT', body: data })
  },
  delete: async (id: number) => {
    return apiFetch<ApiResponse>(`/customers/${id}`, { method: 'DELETE' })
  },
  import: async (items: any[], skipDuplicate?: boolean) => {
    return apiFetch<ApiResponse<any>>('/customers/import', { method: 'POST', body: { items, skipDuplicate } })
  },
}

// 供应商 API
export const supplierApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/suppliers', { params })
  },
  detail: async (id: number) => {
    return apiFetch<ApiResponse<any>>(`/suppliers/${id}`)
  },
  create: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/suppliers', { method: 'POST', body: data })
  },
  update: async (id: number, data: any) => {
    return apiFetch<ApiResponse<any>>(`/suppliers/${id}`, { method: 'PUT', body: data })
  },
  delete: async (id: number) => {
    return apiFetch<ApiResponse>(`/suppliers/${id}`, { method: 'DELETE' })
  },
  import: async (items: any[], skipDuplicate?: boolean) => {
    return apiFetch<ApiResponse<any>>('/suppliers/import', { method: 'POST', body: { items, skipDuplicate } })
  },
}

// 仓库 API
export const warehouseApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/warehouses', { params })
  },
  detail: async (id: number) => {
    return apiFetch<ApiResponse<any>>(`/warehouses/${id}`)
  },
  create: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/warehouses', { method: 'POST', body: data })
  },
  update: async (id: number, data: any) => {
    return apiFetch<ApiResponse<any>>(`/warehouses/${id}`, { method: 'PUT', body: data })
  },
  delete: async (id: number) => {
    return apiFetch<ApiResponse>(`/warehouses/${id}`, { method: 'DELETE' })
  },
}

// 库存 API
export const inventoryApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/inventory', { params })
  },
  summary: async (params?: any) => {
    return apiFetch<ApiResponse<any>>('/inventory/summary', { params })
  },
  transactions: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/inventory/transactions', { params })
  },
  alerts: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/inventory/alerts', { params })
  },
  byProduct: async (productId: number) => {
    return apiFetch<ApiResponse<any>>(`/inventory/product/${productId}`)
  },
  adjust: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/inventory/adjust', { method: 'POST', body: data })
  },
  checkAlerts: async () => {
    return apiFetch<ApiResponse>('/inventory/check-alerts', { method: 'POST' })
  },
}

// 单据 API
export const billApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/bills', { params })
  },
  stats: async (params?: any) => {
    return apiFetch<ApiResponse<any>>('/bills/stats', { params })
  },
  detail: async (id: number) => {
    return apiFetch<ApiResponse<any>>(`/bills/${id}`)
  },
  create: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/bills', { method: 'POST', body: data })
  },
  update: async (id: number, data: any) => {
    return apiFetch<ApiResponse<any>>(`/bills/${id}`, { method: 'PUT', body: data })
  },
  submit: async (id: number) => {
    return apiFetch<ApiResponse>(`/bills/${id}/submit`, { method: 'PUT' })
  },
  approve: async (id: number) => {
    return apiFetch<ApiResponse>(`/bills/${id}/approve`, { method: 'PUT' })
  },
  cancel: async (id: number, reason?: string) => {
    return apiFetch<ApiResponse>(`/bills/${id}/cancel`, { method: 'PUT', body: { reason } })
  },
  reverse: async (id: number) => {
    return apiFetch<ApiResponse>(`/bills/${id}/reverse`, { method: 'POST' })
  },
  copy: async (id: number, newBillType?: string) => {
    return apiFetch<ApiResponse<any>>(`/bills/${id}/copy`, { method: 'POST', body: { newBillType } })
  },
  // 批量操作
  batchSubmit: async (ids: number[]) => {
    return apiFetch<ApiResponse>('/bills/batch/submit', { method: 'POST', body: { ids } })
  },
  batchApprove: async (ids: number[]) => {
    return apiFetch<ApiResponse>('/bills/batch/approve', { method: 'POST', body: { ids } })
  },
  batchCancel: async (ids: number[], reason?: string) => {
    return apiFetch<ApiResponse>('/bills/batch/cancel', { method: 'POST', body: { ids, reason } })
  },
  batchDelete: async (ids: number[]) => {
    return apiFetch<ApiResponse>('/bills/batch/delete', { method: 'POST', body: { ids } })
  },
  // 引用链管理
  getReferences: async (id: number) => {
    return apiFetch<ApiResponse<any[]>>(`/bills/${id}/references`)
  },
  getReferencedBy: async (id: number) => {
    return apiFetch<ApiResponse<any[]>>(`/bills/${id}/referenced-by`)
  },
  addReference: async (id: number, sourceBillId: number, referenceType: string) => {
    return apiFetch<ApiResponse>(`/bills/${id}/references`, { method: 'POST', body: { sourceBillId, referenceType } })
  },
}

// 收付款 API
export const paymentApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/payments', { params })
  },
  detail: async (id: number) => {
    return apiFetch<ApiResponse<any>>(`/payments/${id}`)
  },
  create: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/payments', { method: 'POST', body: data })
  },
  confirm: async (id: number, userId: number) => {
    return apiFetch<ApiResponse>(`/payments/${id}/confirm`, { method: 'PUT', body: { userId } })
  },
  cancel: async (id: number) => {
    return apiFetch<ApiResponse>(`/payments/${id}/cancel`, { method: 'PUT' })
  },
}

// 报表 API
export const reportApi = {
  sales: async (params: any) => {
    return apiFetch<ApiResponse<any>>('/reports/sales', { params })
  },
  purchase: async (params: any) => {
    return apiFetch<ApiResponse<any>>('/reports/purchase', { params })
  },
  inventory: async (params?: any) => {
    return apiFetch<ApiResponse<any>>('/reports/inventory', { params })
  },
  finance: async (params: any) => {
    return apiFetch<ApiResponse<any>>('/reports/finance', { params })
  },
  // 报表钻取
  getDetail: async (params: any) => {
    return apiFetch<ApiResponse<any>>('/reports/drill-down/detail', { params })
  },
  getBills: async (params: any) => {
    return apiFetch<ApiResponse<any>>('/reports/drill-down/bills', { params })
  },
  // 同比环比分析
  getYearOverYear: async (params: any) => {
    return apiFetch<ApiResponse<any>>('/reports/comparison/year-over-year', { params })
  },
  getMonthOverMonth: async (params: any) => {
    return apiFetch<ApiResponse<any>>('/reports/comparison/month-over-month', { params })
  },
  // PDF 导出
  exportPdf: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/reports/export/pdf', { method: 'POST', body: data })
  },
  // 缓存管理
  clearCache: async (reportType?: string) => {
    return apiFetch<ApiResponse>('/reports/cache/clear', { method: 'POST', params: { reportType } })
  },
}

// 看板 API
export const dashboardApi = {
  overview: async () => {
    return apiFetch<ApiResponse<any>>('/dashboard/overview')
  },
}

// 用户 API
export const userApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/users', { params })
  },
  detail: async (id: number) => {
    return apiFetch<ApiResponse<any>>(`/users/${id}`)
  },
  create: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/users', { method: 'POST', body: data })
  },
  update: async (id: number, data: any) => {
    return apiFetch<ApiResponse<any>>(`/users/${id}`, { method: 'PUT', body: data })
  },
  delete: async (id: number) => {
    return apiFetch<ApiResponse>(`/users/${id}`, { method: 'DELETE' })
  },
  changePassword: async (id: number, data: any) => {
    return apiFetch<ApiResponse>(`/users/${id}/password`, { method: 'PUT', body: data })
  },
  resetPassword: async (id: number, newPassword: string) => {
    return apiFetch<ApiResponse>(`/users/${id}/reset-password`, { method: 'POST', body: { newPassword } })
  },
}

// 角色 API
export const roleApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/roles', { params })
  },
  detail: async (id: number) => {
    return apiFetch<ApiResponse<any>>(`/roles/${id}`)
  },
  create: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/roles', { method: 'POST', body: data })
  },
  update: async (id: number, data: any) => {
    return apiFetch<ApiResponse<any>>(`/roles/${id}`, { method: 'PUT', body: data })
  },
  delete: async (id: number) => {
    return apiFetch<ApiResponse>(`/roles/${id}`, { method: 'DELETE' })
  },
  permissions: async () => {
    return apiFetch<ApiResponse<any[]>>('/roles/permissions')
  },
}

// 系统 API
export const systemApi = {
  getConfig: async () => {
    return apiFetch<ApiResponse<any>>('/system/config')
  },
  upsertConfig: async (key: string, value: any, description?: string) => {
    return apiFetch<ApiResponse>(`/system/config/${key}`, { method: 'PUT', body: { value, description } })
  },
  getCompany: async () => {
    return apiFetch<ApiResponse<any>>('/system/company')
  },
  updateCompany: async (id: number, data: any) => {
    return apiFetch<ApiResponse>(`/system/company/${id}`, { method: 'PUT', body: data })
  },
  // 编号规则
  getBillNoRules: async () => {
    return apiFetch<ApiResponse<any[]>>('/system/bill-no-rules')
  },
  updateBillNoRule: async (id: number, data: any) => {
    return apiFetch<ApiResponse>(`/system/bill-no-rules/${id}`, { method: 'PUT', body: data })
  },
}

// 审计日志 API
export const auditLogApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/audit-logs', { params })
  },
}

// 对账 API
export const reconciliationApi = {
  customerSummary: async (params: any) => {
    return apiFetch<ApiResponse<any>>('/reconciliation/customer-summary', { params })
  },
  supplierSummary: async (params: any) => {
    return apiFetch<ApiResponse<any>>('/reconciliation/supplier-summary', { params })
  },
  detail: async (params: any) => {
    return apiFetch<ApiResponse<any>>('/reconciliation/detail', { params })
  },
}

// 打印模板 API
export const printTemplateApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/print-templates', { params })
  },
  detail: async (id: number) => {
    return apiFetch<ApiResponse<any>>(`/print-templates/${id}`)
  },
  create: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/print-templates', { method: 'POST', body: data })
  },
  update: async (id: number, data: any) => {
    return apiFetch<ApiResponse<any>>(`/print-templates/${id}`, { method: 'PUT', body: data })
  },
  delete: async (id: number) => {
    return apiFetch<ApiResponse>(`/print-templates/${id}`, { method: 'DELETE' })
  },
  setDefault: async (id: number) => {
    return apiFetch<ApiResponse>(`/print-templates/${id}/default`, { method: 'PUT' })
  },
}

// 批次管理 API
export const batchApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/batches', { params })
  },
  detail: async (id: number) => {
    return apiFetch<ApiResponse<any>>(`/batches/${id}`)
  },
  create: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/batches', { method: 'POST', body: data })
  },
  update: async (id: number, data: any) => {
    return apiFetch<ApiResponse<any>>(`/batches/${id}`, { method: 'PUT', body: data })
  },
  expiring: async (days?: number) => {
    return apiFetch<ApiResponse<any[]>>('/batches/expiring', { params: { days } })
  },
  inventory: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/batches/inventory', { params })
  },
  selectForOutbound: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/batches/select', { method: 'POST', body: data })
  },
  updateExpiredStatus: async () => {
    return apiFetch<ApiResponse>('/batches/update-expired', { method: 'POST' })
  },
}

// 单位管理 API
export const unitApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/units', { params })
  },
  detail: async (id: number) => {
    return apiFetch<ApiResponse<any>>(`/units/${id}`)
  },
  create: async (data: any) => {
    return apiFetch<ApiResponse<any>>('/units', { method: 'POST', body: data })
  },
  update: async (id: number, data: any) => {
    return apiFetch<ApiResponse<any>>(`/units/${id}`, { method: 'PUT', body: data })
  },
  delete: async (id: number) => {
    return apiFetch<ApiResponse>(`/units/${id}`, { method: 'DELETE' })
  },
}

// 通知管理 API
export const notificationApi = {
  list: async (params?: any) => {
    return apiFetch<ApiResponse<PagedResponse<any>>>('/notifications', { params })
  },
  unreadCount: async () => {
    return apiFetch<ApiResponse<{ count: number }>>('/notifications/unread-count')
  },
  markRead: async (id: number) => {
    return apiFetch<ApiResponse>(`/notifications/${id}/read`, { method: 'PUT' })
  },
  markAllRead: async () => {
    return apiFetch<ApiResponse>('/notifications/read-all', { method: 'PUT' })
  },
}
