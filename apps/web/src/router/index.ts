import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { toast } from 'vue-sonner'

const staticRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { layout: 'auth', public: true },
  },
  {
    path: '/',
    component: () => import('@/layouts/DefaultLayout.vue'),
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/Index.vue'),
        meta: { title: '经营看板' },
      },
      // 商品
      {
        path: 'products',
        name: 'ProductList',
        component: () => import('@/views/product/ProductList.vue'),
        meta: { title: '商品管理', permission: 'product:view' },
      },
      {
        path: 'products/create',
        name: 'ProductCreate',
        component: () => import('@/views/product/ProductForm.vue'),
        meta: { title: '新建商品', permission: 'product:create' },
      },
      {
        path: 'products/:id/edit',
        name: 'ProductEdit',
        component: () => import('@/views/product/ProductForm.vue'),
        meta: { title: '编辑商品', permission: 'product:edit' },
      },
      {
        path: 'categories',
        name: 'CategoryList',
        component: () => import('@/views/product/CategoryList.vue'),
        meta: { title: '商品分类', permission: 'product:view' },
      },
      // 客户/供应商
      {
        path: 'customers',
        name: 'CustomerList',
        component: () => import('@/views/customer/CustomerList.vue'),
        meta: { title: '客户管理', permission: 'customer:view' },
      },
      {
        path: 'suppliers',
        name: 'SupplierList',
        component: () => import('@/views/customer/SupplierList.vue'),
        meta: { title: '供应商管理', permission: 'supplier:view' },
      },
      // 仓库/库存
      {
        path: 'warehouses',
        name: 'WarehouseList',
        component: () => import('@/views/warehouse/WarehouseList.vue'),
        meta: { title: '仓库管理', permission: 'warehouse:view' },
      },
      {
        path: 'inventory',
        name: 'InventoryList',
        component: () => import('@/views/warehouse/InventoryList.vue'),
        meta: { title: '库存查询', permission: 'inventory:view' },
      },
      {
        path: 'inventory-alerts',
        name: 'InventoryAlert',
        component: () => import('@/views/warehouse/InventoryAlert.vue'),
        meta: { title: '库存预警', permission: 'inventory:view' },
      },
      // 批次管理
      {
        path: 'batches',
        name: 'BatchList',
        component: () => import('@/views/batch/BatchList.vue'),
        meta: { title: '批次管理', permission: 'batch:view' },
      },
      // 扫码
      {
        path: 'scan-order',
        name: 'ScanOrder',
        component: () => import('@/views/scanner/ScanOrder.vue'),
        meta: { title: '扫码开单', permission: 'delivery:create' },
      },
      {
        path: 'scan-stocktake',
        name: 'ScanStocktake',
        component: () => import('@/views/scanner/ScanStocktake.vue'),
        meta: { title: '扫码盘点', permission: 'inventory:view' },
      },
      // 单据
      {
        path: 'bills/delivery',
        name: 'DeliveryList',
        component: () => import('@/views/bill/DeliveryList.vue'),
        meta: { title: '送货单', permission: 'delivery:view' },
      },
      {
        path: 'bills/delivery/create',
        name: 'DeliveryCreate',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '新建送货单', billType: 'DELIVERY', permission: 'delivery:create' },
      },
      {
        path: 'bills/delivery/:id/edit',
        name: 'DeliveryEdit',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '编辑送货单', billType: 'DELIVERY', permission: 'delivery:edit' },
      },
      {
        path: 'bills/purchase-order',
        name: 'PurchaseOrderList',
        component: () => import('@/views/bill/PurchaseOrderList.vue'),
        meta: { title: '采购订单', permission: 'purchase-order:view' },
      },
      {
        path: 'bills/purchase-order/create',
        name: 'PurchaseOrderCreate',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: {
          title: '新建采购订单',
          billType: 'PURCHASE_ORDER',
          permission: 'purchase-order:create',
        },
      },
      {
        path: 'bills/purchase-order/:id/edit',
        name: 'PurchaseOrderEdit',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: {
          title: '编辑采购订单',
          billType: 'PURCHASE_ORDER',
          permission: 'purchase-order:create',
        },
      },
      {
        path: 'bills/purchase-in',
        name: 'PurchaseInList',
        component: () => import('@/views/bill/PurchaseInList.vue'),
        meta: { title: '采购入仓', permission: 'purchase-in:view' },
      },
      {
        path: 'bills/purchase-in/create',
        name: 'PurchaseInCreate',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '新建采购入仓', billType: 'PURCHASE_IN', permission: 'purchase-in:create' },
      },
      {
        path: 'bills/purchase-in/:id/edit',
        name: 'PurchaseInEdit',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '编辑采购入仓', billType: 'PURCHASE_IN', permission: 'purchase-in:create' },
      },
      {
        path: 'bills/sales-order',
        name: 'SalesOrderList',
        component: () => import('@/views/bill/SalesOrderList.vue'),
        meta: { title: '销售订单', permission: 'sales-order:view' },
      },
      {
        path: 'bills/sales-order/create',
        name: 'SalesOrderCreate',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '新建销售订单', billType: 'SALES_ORDER', permission: 'sales-order:create' },
      },
      {
        path: 'bills/sales-order/:id/edit',
        name: 'SalesOrderEdit',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '编辑销售订单', billType: 'SALES_ORDER', permission: 'sales-order:create' },
      },
      {
        path: 'bills/quotation',
        name: 'QuotationList',
        component: () => import('@/views/bill/QuotationList.vue'),
        meta: { title: '报价单', permission: 'quotation:view' },
      },
      {
        path: 'bills/quotation/create',
        name: 'QuotationCreate',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '新建报价单', billType: 'QUOTATION', permission: 'quotation:create' },
      },
      {
        path: 'bills/quotation/:id/edit',
        name: 'QuotationEdit',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '编辑报价单', billType: 'QUOTATION', permission: 'quotation:create' },
      },
      {
        path: 'bills/purchase-return',
        name: 'PurchaseReturnList',
        component: () => import('@/views/bill/PurchaseReturnList.vue'),
        meta: { title: '采购退货', permission: 'purchase-return:view' },
      },
      {
        path: 'bills/purchase-return/create',
        name: 'PurchaseReturnCreate',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: {
          title: '新建采购退货',
          billType: 'PURCHASE_RETURN',
          permission: 'purchase-return:create',
        },
      },
      {
        path: 'bills/purchase-return/:id/edit',
        name: 'PurchaseReturnEdit',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: {
          title: '编辑采购退货',
          billType: 'PURCHASE_RETURN',
          permission: 'purchase-return:create',
        },
      },
      {
        path: 'bills/sales-return',
        name: 'SalesReturnList',
        component: () => import('@/views/bill/SalesReturnList.vue'),
        meta: { title: '销售退货', permission: 'sales-return:view' },
      },
      {
        path: 'bills/sales-return/create',
        name: 'SalesReturnCreate',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: {
          title: '新建销售退货',
          billType: 'SALES_RETURN',
          permission: 'sales-return:create',
        },
      },
      {
        path: 'bills/sales-return/:id/edit',
        name: 'SalesReturnEdit',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: {
          title: '编辑销售退货',
          billType: 'SALES_RETURN',
          permission: 'sales-return:create',
        },
      },
      {
        path: 'bills/stock-in',
        name: 'StockInList',
        component: () => import('@/views/bill/StockInList.vue'),
        meta: { title: '入仓单', permission: 'stock-in:view' },
      },
      {
        path: 'bills/stock-in/create',
        name: 'StockInCreate',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '新建入仓单', billType: 'STOCK_IN', permission: 'stock-in:create' },
      },
      {
        path: 'bills/stock-in/:id/edit',
        name: 'StockInEdit',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '编辑入仓单', billType: 'STOCK_IN', permission: 'stock-in:create' },
      },
      {
        path: 'bills/stock-out',
        name: 'StockOutList',
        component: () => import('@/views/bill/StockOutList.vue'),
        meta: { title: '出仓单', permission: 'stock-out:view' },
      },
      {
        path: 'bills/stock-out/create',
        name: 'StockOutCreate',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '新建出仓单', billType: 'STOCK_OUT', permission: 'stock-out:create' },
      },
      {
        path: 'bills/stock-out/:id/edit',
        name: 'StockOutEdit',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '编辑出仓单', billType: 'STOCK_OUT', permission: 'stock-out:create' },
      },
      {
        path: 'bills/stock-surplus',
        name: 'StockSurplusList',
        component: () => import('@/views/bill/StockSurplusList.vue'),
        meta: { title: '报溢单', permission: 'stock-surplus:view' },
      },
      {
        path: 'bills/stock-surplus/create',
        name: 'StockSurplusCreate',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: {
          title: '新建报溢单',
          billType: 'STOCK_SURPLUS',
          permission: 'stock-surplus:create',
        },
      },
      {
        path: 'bills/stock-surplus/:id/edit',
        name: 'StockSurplusEdit',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: {
          title: '编辑报溢单',
          billType: 'STOCK_SURPLUS',
          permission: 'stock-surplus:create',
        },
      },
      {
        path: 'bills/stock-loss',
        name: 'StockLossList',
        component: () => import('@/views/bill/StockLossList.vue'),
        meta: { title: '报损单', permission: 'stock-loss:view' },
      },
      {
        path: 'bills/stock-loss/create',
        name: 'StockLossCreate',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '新建报损单', billType: 'STOCK_LOSS', permission: 'stock-loss:create' },
      },
      {
        path: 'bills/stock-loss/:id/edit',
        name: 'StockLossEdit',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '编辑报损单', billType: 'STOCK_LOSS', permission: 'stock-loss:create' },
      },
      {
        path: 'bills/assembly',
        name: 'AssemblyList',
        component: () => import('@/views/bill/AssemblyList.vue'),
        meta: { title: '组装单', permission: 'assembly:view' },
      },
      {
        path: 'bills/assembly/create',
        name: 'AssemblyCreate',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '新建组装单', billType: 'ASSEMBLY', permission: 'assembly:create' },
      },
      {
        path: 'bills/assembly/:id/edit',
        name: 'AssemblyEdit',
        component: () => import('@/views/bill/BillForm.vue'),
        meta: { title: '编辑组装单', billType: 'ASSEMBLY', permission: 'assembly:create' },
      },
      // 财务
      {
        path: 'payments',
        name: 'PaymentList',
        component: () => import('@/views/finance/PaymentList.vue'),
        meta: { title: '收付款', permission: 'payment:view' },
      },
      {
        path: 'reconciliation',
        name: 'ReconciliationList',
        component: () => import('@/views/finance/ReconciliationList.vue'),
        meta: { title: '对账管理', permission: 'payment:view' },
      },
      // 报表
      {
        path: 'reports/sales',
        name: 'SalesReport',
        component: () => import('@/views/report/SalesReport.vue'),
        meta: { title: '销售报表', permission: 'report:sales' },
      },
      {
        path: 'reports/inventory',
        name: 'InventoryReport',
        component: () => import('@/views/report/InventoryReport.vue'),
        meta: { title: '库存报表', permission: 'report:inventory' },
      },
      {
        path: 'reports/finance',
        name: 'FinanceReport',
        component: () => import('@/views/report/FinanceReport.vue'),
        meta: { title: '财务报表', permission: 'report:finance' },
      },
      // 系统
      {
        path: 'system/users',
        name: 'UserList',
        component: () => import('@/views/system/UserList.vue'),
        meta: { title: '用户管理', permission: 'system:user-manage' },
      },
      {
        path: 'system/roles',
        name: 'RoleList',
        component: () => import('@/views/system/RoleList.vue'),
        meta: { title: '角色管理', permission: 'system:role-manage' },
      },
      {
        path: 'system/audit-log',
        name: 'AuditLog',
        component: () => import('@/views/system/AuditLog.vue'),
        meta: { title: '操作日志', permission: 'system:audit-log' },
      },
      {
        path: 'system/config',
        name: 'ConfigList',
        component: () => import('@/views/system/ConfigList.vue'),
        meta: { title: '系统配置', permission: 'system:config' },
      },
      // 打印模板
      {
        path: 'system/print-templates',
        name: 'PrintTemplateList',
        component: () => import('@/views/print-template/PrintTemplateList.vue'),
        meta: { title: '打印模板', permission: 'system:config' },
      },
      // 帮助中心
      {
        path: 'help',
        name: 'HelpCenter',
        component: () => import('@/views/help/HelpCenter.vue'),
        meta: { title: '帮助中心' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/auth/Login.vue'),
    beforeEnter: (_to, _from, next) => {
      next({ name: 'Dashboard' })
    },
    meta: { public: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes: staticRoutes,
})

// 路由守卫：认证 + 权限检查
router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore()

  // 公开页面直接放行
  if (to.meta.public) {
    // 已登录用户访问登录页，跳转到首页
    if (authStore.isAuthenticated && to.name === 'Login') {
      next({ name: 'Dashboard' })
      return
    }
    next()
    return
  }

  // 未认证则跳转登录页
  if (!authStore.isAuthenticated) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
    return
  }

  // 已认证但缺少用户信息（页面刷新后），先恢复
  if (!authStore.user) {
    await authStore.fetchUserInfo()
    // 恢复失败（token 过期等），已被拦截器跳转到登录页
    if (!authStore.user) {
      return
    }
  }

  // 权限检查
  const requiredPermission = to.meta.permission as string | undefined
  if (requiredPermission && !authStore.hasPermission(requiredPermission)) {
    // 无权限时提示用户并跳转到首页
    toast.error('无权限访问该页面')
    next({ name: 'Dashboard' })
    return
  }

  next()
})

export default router
