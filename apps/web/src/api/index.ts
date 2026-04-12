import request from './request'

// 商品 API
export const productApi = {
  list: (params?: any) => request.get('/products', { params }),
  detail: (id: number) => request.get(`/products/${id}`),
  create: (data: any) => request.post('/products', data),
  update: (id: number, data: any) => request.put(`/products/${id}`, data),
  delete: (id: number) => request.delete(`/products/${id}`),
}

// 客户 API
export const customerApi = {
  list: (params?: any) => request.get('/customers', { params }),
  detail: (id: number) => request.get(`/customers/${id}`),
  create: (data: any) => request.post('/customers', data),
  update: (id: number, data: any) => request.put(`/customers/${id}`, data),
  delete: (id: number) => request.delete(`/customers/${id}`),
}

// 供应商 API
export const supplierApi = {
  list: (params?: any) => request.get('/suppliers', { params }),
  detail: (id: number) => request.get(`/suppliers/${id}`),
  create: (data: any) => request.post('/suppliers', data),
  update: (id: number, data: any) => request.put(`/suppliers/${id}`, data),
  delete: (id: number) => request.delete(`/suppliers/${id}`),
}

// 仓库 API
export const warehouseApi = {
  list: (params?: any) => request.get('/warehouses', { params }),
  detail: (id: number) => request.get(`/warehouses/${id}`),
  create: (data: any) => request.post('/warehouses', data),
  update: (id: number, data: any) => request.put(`/warehouses/${id}`, data),
  delete: (id: number) => request.delete(`/warehouses/${id}`),
}

// 库存 API
export const inventoryApi = {
  list: (params?: any) => request.get('/inventory', { params }),
  summary: (params?: any) => request.get('/inventory/summary', { params }),
  transactions: (params?: any) => request.get('/inventory/transactions', { params }),
  alerts: (params?: any) => request.get('/inventory/alerts', { params }),
  byProduct: (productId: number) => request.get(`/inventory/product/${productId}`),
  adjust: (data: any) => request.post('/inventory/adjust', data),
  checkAlerts: () => request.post('/inventory/check-alerts'),
}

// 单据 API
export const billApi = {
  list: (params?: any) => request.get('/bills', { params }),
  stats: (params?: any) => request.get('/bills/stats', { params }),
  detail: (id: number) => request.get(`/bills/${id}`),
  create: (data: any) => request.post('/bills', data),
  update: (id: number, data: any) => request.put(`/bills/${id}`, data),
  submit: (id: number) => request.put(`/bills/${id}/submit`),
  approve: (id: number) => request.put(`/bills/${id}/approve`),
  cancel: (id: number, reason?: string) => request.put(`/bills/${id}/cancel`, { reason }),
}

// 收付款 API
export const paymentApi = {
  list: (params?: any) => request.get('/payments', { params }),
  detail: (id: number) => request.get(`/payments/${id}`),
  create: (data: any) => request.post('/payments', data),
  confirm: (id: number, userId: number) => request.put(`/payments/${id}/confirm`, { userId }),
  cancel: (id: number) => request.put(`/payments/${id}/cancel`),
}

// 报表 API
export const reportApi = {
  sales: (params: any) => request.get('/reports/sales', { params }),
  purchase: (params: any) => request.get('/reports/purchase', { params }),
  inventory: (params?: any) => request.get('/reports/inventory', { params }),
  finance: (params: any) => request.get('/reports/finance', { params }),
}

// 看板 API
export const dashboardApi = {
  overview: () => request.get('/dashboard/overview'),
}

// 通知 API
export const notificationApi = {
  list: (params?: any) => request.get('/notifications', { params }),
  unreadCount: () => request.get('/notifications/unread-count'),
  markRead: (id: number) => request.put(`/notifications/${id}/read`),
  markAllRead: () => request.put('/notifications/read-all'),
}

// 用户 API
export const userApi = {
  list: (params?: any) => request.get('/users', { params }),
  detail: (id: number) => request.get(`/users/${id}`),
  create: (data: any) => request.post('/users', data),
  update: (id: number, data: any) => request.put(`/users/${id}`, data),
  delete: (id: number) => request.delete(`/users/${id}`),
  changePassword: (id: number, data: any) => request.put(`/users/${id}/password`, data),
  resetPassword: (id: number, newPassword: string) =>
    request.post(`/users/${id}/reset-password`, { userId: id, newPassword }),
}

// 系统 API
export const systemApi = {
  getConfig: () => request.get('/system/config'),
  upsertConfig: (key: string, value: any, description?: string) =>
    request.put(`/system/config/${key}`, { value, description }),
  getCompany: () => request.get('/system/company'),
  updateCompany: (id: number, data: any) => request.put(`/system/company/${id}`, data),
  getBillNoRules: () => request.get('/system/bill-no-rules'),
}

// 审计日志 API
export const auditLogApi = {
  list: (params?: any) => request.get('/audit-logs', { params }),
}

// 角色 API
export const roleApi = {
  list: (params?: any) => request.get('/roles', { params }),
  detail: (id: number) => request.get(`/roles/${id}`),
  create: (data: any) => request.post('/roles', data),
  update: (id: number, data: any) => request.put(`/roles/${id}`, data),
  delete: (id: number) => request.delete(`/roles/${id}`),
  permissions: () => request.get('/roles/permissions'),
}

// 分类 API
export const categoryApi = {
  list: (params?: any) => request.get('/categories', { params }),
  create: (data: any) => request.post('/categories', data),
  update: (id: number, data: any) => request.put(`/categories/${id}`, data),
  delete: (id: number) => request.delete(`/categories/${id}`),
}

// 对账 API
export const reconciliationApi = {
  customerSummary: (params: any) => request.get('/reconciliation/customer-summary', { params }),
  supplierSummary: (params: any) => request.get('/reconciliation/supplier-summary', { params }),
  detail: (params: any) => request.get('/reconciliation/detail', { params }),
}
