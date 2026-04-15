import {
  LayoutDashboardIcon,
  PackageIcon,
  UsersIcon,
  WarehouseIcon,
  FileTextIcon,
  DollarSignIcon,
  BarChartIcon,
  SettingsIcon,
  UserIcon,
  ShieldIcon,
  LayersIcon,
  PrinterIcon,
  HelpCircleIcon,
  PaletteIcon,
  ListTodoIcon,
} from '@lucide/vue'

import type { NavGroup } from '@/components/app-sidebar/types'

export function useSidebar() {
  // 设置页面导航项（保留原有 General 部分）
  const settingsNavItems = [
    { title: '个人设置', url: '/settings/', icon: UserIcon },
    { title: '外观设置', url: '/settings/appearance', icon: PaletteIcon },
  ]

  // 主导航数据
  const navData = ref<NavGroup[]>([
    // 保留 General 部分
    {
      title: 'General',
      items: [
        { title: '控制台', url: '/dashboard', icon: LayoutDashboardIcon },
        { title: 'Tasks', url: '/tasks', icon: ListTodoIcon },
      ],
    },
    // Dream-CRM 业务模块
    {
      title: '基础资料',
      items: [
        {
          title: '商品管理',
          icon: PackageIcon,
          items: [
            { title: '商品列表', url: '/product/list' },
            { title: '商品分类', url: '/product/category' },
          ],
        },
        {
          title: '往来单位',
          icon: UsersIcon,
          items: [
            { title: '客户管理', url: '/customer/list' },
            { title: '供应商管理', url: '/supplier/list' },
          ],
        },
        {
          title: '仓库管理',
          icon: WarehouseIcon,
          items: [
            { title: '仓库设置', url: '/warehouse/list' },
            { title: '库存查询', url: '/inventory/list' },
            { title: '库存预警', url: '/inventory/alert' },
          ],
        },
      ],
    },
    {
      title: '单据管理',
      items: [
        {
          title: '采购单据',
          icon: FileTextIcon,
          items: [
            { title: '采购订单', url: '/bill/purchase-order' },
            { title: '采购入库', url: '/bill/purchase-in' },
            { title: '采购退货', url: '/bill/purchase-return' },
          ],
        },
        {
          title: '销售单据',
          icon: FileTextIcon,
          items: [
            { title: '销售报价', url: '/bill/quotation' },
            { title: '销售订单', url: '/bill/sales-order' },
            { title: '销售出库', url: '/bill/delivery' },
            { title: '销售退货', url: '/bill/sales-return' },
          ],
        },
        {
          title: '库存单据',
          icon: WarehouseIcon,
          items: [
            { title: '其他入库', url: '/bill/stock-in' },
            { title: '其他出库', url: '/bill/stock-out' },
            { title: '库存盘点', url: '/bill/stock-surplus' },
            { title: '库存报损', url: '/bill/stock-loss' },
            { title: '组装单', url: '/bill/assembly' },
          ],
        },
      ],
    },
    {
      title: '财务管理',
      items: [
        { title: '收付款管理', url: '/finance/payment', icon: DollarSignIcon },
        { title: '对账管理', url: '/finance/reconciliation', icon: FileTextIcon },
      ],
    },
    {
      title: '报表中心',
      items: [
        { title: '销售报表', url: '/report/sales', icon: BarChartIcon },
        { title: '采购报表', url: '/report/purchase', icon: BarChartIcon },
        { title: '库存报表', url: '/report/inventory', icon: BarChartIcon },
        { title: '财务报表', url: '/report/finance', icon: BarChartIcon },
      ],
    },
    {
      title: '系统管理',
      items: [
        {
          title: '用户管理',
          icon: UserIcon,
          items: [
            { title: '用户列表', url: '/system/user' },
            { title: '角色管理', url: '/system/role' },
          ],
        },
        { title: '系统配置', url: '/system/config', icon: SettingsIcon },
        { title: '审计日志', url: '/system/audit-log', icon: ShieldIcon },
        { title: '打印模板', url: '/print-template', icon: PrinterIcon },
        { title: '批次管理', url: '/batch', icon: LayersIcon },
      ],
    },
    // 保留 Other 部分
    {
      title: 'Other',
      items: [
        { title: '设置', items: settingsNavItems, icon: SettingsIcon },
        { title: '帮助中心', url: '/help-center', icon: HelpCircleIcon },
      ],
    },
  ])

  const otherPages = ref<NavGroup[]>([])

  return {
    navData,
    otherPages,
    settingsNavItems,
  }
}
