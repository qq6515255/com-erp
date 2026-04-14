<template>
  <SidebarProvider>
    <Sidebar id="sidebar" collapsible="icon" class="border-r">
      <!-- Sidebar Header -->
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" :is-active="true">
              <div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Package class="size-4" />
              </div>
              <div class="grid flex-1 text-left text-sm leading-tight">
                <span class="truncate font-semibold">Dream-CRM</span>
                <span class="truncate text-xs text-muted-foreground">云销存系统</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <!-- Sidebar Navigation -->
      <SidebarContent>
        <SidebarGroup v-for="group in filteredMenuGroups" :key="group.label">
          <SidebarGroupLabel>{{ group.label }}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem v-for="item in group.items" :key="item.path">
                <SidebarMenuButton as-child :is-active="isActive(item.path)" :tooltip="item.title">
                  <router-link :to="item.path">
                    <component :is="item.icon" />
                    <span>{{ item.title }}</span>
                  </router-link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <!-- Sidebar Footer -->
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger id="user-menu" as-child>
                <SidebarMenuButton size="lg">
                  <Avatar class="h-8 w-8 rounded-lg">
                    <AvatarFallback class="rounded-lg bg-primary text-primary-foreground text-xs">
                      {{ userInitial }}
                    </AvatarFallback>
                  </Avatar>
                  <div class="grid flex-1 text-left text-sm leading-tight">
                    <span class="truncate font-semibold">{{ authStore.user?.realName || authStore.user?.username }}</span>
                    <span class="truncate text-xs text-muted-foreground">{{ authStore.user?.username }}</span>
                  </div>
                  <ChevronsUpDown class="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent class="w-56" align="end" side="top">
                <DropdownMenuLabel class="p-0 font-normal">
                  <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <Avatar class="h-8 w-8 rounded-lg">
                      <AvatarFallback class="rounded-lg bg-primary text-primary-foreground text-xs">
                        {{ userInitial }}
                      </AvatarFallback>
                    </Avatar>
                    <div class="grid flex-1 text-left text-sm leading-tight">
                      <span class="truncate font-semibold">{{ authStore.user?.realName || authStore.user?.username }}</span>
                      <span class="truncate text-xs text-muted-foreground">{{ authStore.user?.username }}</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem @click="router.push('/help')">
                  <HelpCircle class="mr-2 h-4 w-4" />
                  帮助中心
                </DropdownMenuItem>
                <DropdownMenuItem @click="router.push('/system/users')">
                  <Settings class="mr-2 h-4 w-4" />
                  个人设置
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem @click="handleLogout" class="text-destructive focus:text-destructive">
                  <LogOut class="mr-2 h-4 w-4" />
                  退出登录
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>

    <SidebarInset>
      <!-- Header -->
      <header class="flex h-14 items-center gap-2 border-b bg-background px-3 md:px-6 md:gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" class="h-6 hidden sm:block" />
        <h2 class="text-sm md:text-base font-medium truncate flex-1 sm:flex-none">{{ currentTitle }}</h2>
        <div class="flex items-center gap-1 md:gap-2">
          <!-- 命令面板搜索 -->
          <CommandMenuPanel />

          <!-- 主题切换 -->
          <Tooltip>
            <TooltipTrigger as-child>
              <Button variant="ghost" size="icon" @click="toggleTheme" class="h-9 w-9" data-tour="theme-toggle">
                <Sun v-if="appStore.theme === 'dark'" class="h-4 w-4" />
                <Moon v-else class="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>切换主题</TooltipContent>
          </Tooltip>

          <!-- 通知铃铛 -->
          <Popover>
            <PopoverTrigger as-child>
              <Button variant="ghost" size="icon" class="relative h-9 w-9" data-tour="notifications">
                <Bell class="h-4 w-4" />
                <Badge v-if="unreadCount > 0" variant="destructive" class="absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[10px]">
                  {{ unreadCount > 9 ? '9+' : unreadCount }}
                </Badge>
              </Button>
            </PopoverTrigger>
            <PopoverContent class="w-72 md:w-80 p-0" align="end">
              <div class="flex items-center justify-between px-4 py-3 border-b">
                <span class="font-medium text-sm">通知</span>
                <Button variant="ghost" size="sm" @click="markAllRead" class="h-auto p-0 text-xs text-primary hover:underline">
                  全部已读
                </Button>
              </div>
              <ScrollArea class="max-h-64">
                <div v-for="n in notifications" :key="n.id"
                  :class="['px-4 py-3 border-b hover:bg-muted cursor-pointer transition-colors', !n.isRead && 'bg-primary/5']"
                  @click="handleNotificationClick(n)">
                  <div class="text-sm font-medium">{{ n.title }}</div>
                  <div class="text-xs text-muted-foreground mt-1">{{ n.content }}</div>
                  <div class="text-xs text-muted-foreground mt-1">{{ formatTime(n.createdAt) }}</div>
                </div>
                <div v-if="notifications.length === 0" class="px-4 py-6 text-center text-sm text-muted-foreground">
                  暂无通知
                </div>
              </ScrollArea>
            </PopoverContent>
          </Popover>
        </div>
      </header>

      <!-- Tab Bar -->
      <TabBar />

      <!-- Page Content -->
      <main class="flex-1 overflow-y-auto p-3 md:p-6">
        <router-view v-slot="{ Component }">
          <keep-alive :include="cachedViews">
            <component :is="Component" :key="route.path" />
          </keep-alive>
        </router-view>
      </main>
    </SidebarInset>
  </SidebarProvider>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import { useTabStore } from '@/stores/tabs'
import { useTour } from '@/composables/useTour'
import { notificationApi } from '@/api'
import { toast } from 'vue-sonner'

// shadcn-vue 组件
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

// 布局组件
import TabBar from '@/components/layout/TabBar.vue'
import CommandMenuPanel from '@/components/command-menu-panel/index.vue'

// lucide 图标
import { Package, ChevronsUpDown, Settings, LogOut, Sun, Moon, Bell, HelpCircle,
  LayoutDashboard, Box, Tag, Users, Building2, Warehouse, ClipboardList, AlertTriangle,
  Truck, FileUp, FileDown, FileText, RotateCcw, ArrowDownToLine, ArrowUpFromLine,
  PlusCircle, MinusCircle, Wrench, Banknote, Receipt, TrendingUp, BarChart3, PieChart,
  UserCog, ShieldCheck, ScrollText, Cog } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()
const tabStore = useTabStore()
const { startTour, shouldShowFirstLoginTour } = useTour()

const currentTitle = computed(() => (route.meta.title as string) || '')

const userInitial = computed(() => (authStore.user?.realName || authStore.user?.username || '?')[0])

// 缓存的视图组件名（用于 keep-alive）
// 注意：由于 Vue 组件未定义 name 属性，keep-alive 的 include 无法匹配
// 改用路由路径作为 key 来强制刷新，避免缓存导致的 parentNode 错误
const cachedViews = computed(() => {
  // 返回空数组，禁用 keep-alive 缓存
  // 如果需要缓存，需要为每个组件添加 defineOptions({ name: 'Xxx' })
  return []
})

// 通知相关
const notifications = ref<any[]>([])
const unreadCount = ref(0)
let notificationTimer: ReturnType<typeof setInterval> | null = null

// 菜单定义（lucide 图标）
const iconMap: Record<string, any> = {
  LayoutDashboard, Box, Tag, Users, Building2, Warehouse, ClipboardList, AlertTriangle,
  Truck, FileUp, FileDown, FileText, RotateCcw, ArrowDownToLine, ArrowUpFromLine,
  PlusCircle, MinusCircle, Wrench, Banknote, Receipt, TrendingUp, BarChart3, PieChart,
  UserCog, ShieldCheck, ScrollText, Cog,
}

const menuGroups = [
  {
    label: '概览',
    items: [
      { path: '/', title: '经营看板', icon: 'LayoutDashboard', permission: '' },
    ],
  },
  {
    label: '商品',
    items: [
      { path: '/products', title: '商品管理', icon: 'Box', permission: 'product:view' },
      { path: '/categories', title: '商品分类', icon: 'Tag', permission: 'product:view' },
    ],
  },
  {
    label: '往来',
    items: [
      { path: '/customers', title: '客户管理', icon: 'Users', permission: 'customer:view' },
      { path: '/suppliers', title: '供应商管理', icon: 'Building2', permission: 'supplier:view' },
    ],
  },
  {
    label: '仓库',
    items: [
      { path: '/warehouses', title: '仓库管理', icon: 'Warehouse', permission: 'warehouse:view' },
      { path: '/inventory', title: '库存查询', icon: 'ClipboardList', permission: 'inventory:view' },
      { path: '/inventory-alerts', title: '库存预警', icon: 'AlertTriangle', permission: 'inventory:view' },
      { path: '/batches', title: '批次管理', icon: 'Package', permission: 'batch:view' },
    ],
  },
  {
    label: '单据',
    items: [
      { path: '/bills/delivery', title: '送货单', icon: 'Truck', permission: 'delivery:view' },
      { path: '/bills/sales-order', title: '销售订单', icon: 'FileUp', permission: 'sales-order:view' },
      { path: '/bills/sales-return', title: '销售退货', icon: 'RotateCcw', permission: 'sales-return:view' },
      { path: '/bills/quotation', title: '报价单', icon: 'FileText', permission: 'quotation:view' },
      { path: '/bills/purchase-order', title: '采购订单', icon: 'FileDown', permission: 'purchase-order:view' },
      { path: '/bills/purchase-in', title: '采购入仓', icon: 'ArrowDownToLine', permission: 'purchase-in:view' },
      { path: '/bills/purchase-return', title: '采购退货', icon: 'RotateCcw', permission: 'purchase-return:view' },
      { path: '/bills/stock-in', title: '入仓单', icon: 'ArrowDownToLine', permission: 'stock-in:view' },
      { path: '/bills/stock-out', title: '出仓单', icon: 'ArrowUpFromLine', permission: 'stock-out:view' },
      { path: '/bills/stock-surplus', title: '报溢单', icon: 'PlusCircle', permission: 'stock-surplus:view' },
      { path: '/bills/stock-loss', title: '报损单', icon: 'MinusCircle', permission: 'stock-loss:view' },
      { path: '/bills/assembly', title: '组装单', icon: 'Wrench', permission: 'assembly:view' },
    ],
  },
  {
    label: '财务',
    items: [
      { path: '/payments', title: '收付款', icon: 'Banknote', permission: 'payment:view' },
      { path: '/reconciliation', title: '对账管理', icon: 'Receipt', permission: 'payment:view' },
    ],
  },
  {
    label: '报表',
    items: [
      { path: '/reports/sales', title: '销售报表', icon: 'TrendingUp', permission: 'report:sales' },
      { path: '/reports/inventory', title: '库存报表', icon: 'BarChart3', permission: 'report:inventory' },
      { path: '/reports/finance', title: '财务报表', icon: 'PieChart', permission: 'report:finance' },
    ],
  },
  {
    label: '系统',
    items: [
      { path: '/system/users', title: '用户管理', icon: 'UserCog', permission: 'system:user-manage' },
      { path: '/system/roles', title: '角色管理', icon: 'ShieldCheck', permission: 'system:role-manage' },
      { path: '/system/audit-log', title: '操作日志', icon: 'ScrollText', permission: 'system:audit-log' },
      { path: '/system/config', title: '系统配置', icon: 'Cog', permission: 'system:config' },
    ],
  },
]

// 为菜单项添加图标组件引用
const menuGroupsWithIcons = computed(() =>
  menuGroups.map(group => ({
    ...group,
    items: group.items.map(item => ({
      ...item,
      icon: iconMap[item.icon] || Box,
    })),
  }))
)

// 权限过滤菜单
const filteredMenuGroups = computed(() => {
  const isAdmin = authStore.permissions.includes('system:user-manage')
  return menuGroupsWithIcons.value
    .map(group => ({
      ...group,
      items: group.items.filter(item => {
        if (isAdmin) return true
        if (!item.permission) return true
        return authStore.hasPermission(item.permission)
      }),
    }))
    .filter(group => group.items.length > 0)
})

function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

// 通知相关方法
async function loadNotifications() {
  try {
    const data = await notificationApi.list({ pageSize: 10 })
    notifications.value = data?.list || (Array.isArray(data) ? data : [])
    unreadCount.value = notifications.value.filter((n: any) => !n.isRead).length
  } catch {
    // 忽略通知加载失败
  }
}

async function markAllRead() {
  try {
    await notificationApi.markAllRead()
    notifications.value = notifications.value.map((n: any) => ({ ...n, isRead: true }))
    unreadCount.value = 0
    toast.success('已标记全部已读')
  } catch {
    toast.error('操作失败')
  }
}

function handleNotificationClick(n: any) {
  if (!n.isRead) {
    notificationApi.markRead(n.id).catch(() => {})
    n.isRead = true
    unreadCount.value = Math.max(0, unreadCount.value - 1)
  }
  if (n.link) {
    router.push(n.link)
  }
}

function formatTime(date: string): string {
  if (!date) return ''
  const d = new Date(date)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  return `${Math.floor(diff / 86400000)}天前`
}

function toggleTheme() {
  const next = appStore.theme === 'dark' ? 'light' : appStore.theme === 'light' ? 'system' : 'dark'
  appStore.setTheme(next)
}

function handleLogout() {
  authStore.logout()
  router.push('/login')
  toast.info('已退出登录')
}

// 监听路由变化，自动添加标签页
watch(
  () => route.path,
  (path) => {
    // 跳过登录页和根路径的特殊处理
    if (!path || path === '/login') return

    const title = (route.meta.title as string) || '未命名'
    const tabKey = path

    // 检查是否已存在该标签页
    const existingTab = tabStore.findTabByPath(path)
    if (existingTab) {
      tabStore.setActiveTab(existingTab.key)
    } else {
      tabStore.addTab({
        key: tabKey,
        title,
        path,
        closable: true,
      })
    }
  },
  { immediate: true }
)

onMounted(() => {
  authStore.fetchUserInfo()
  loadNotifications()
  notificationTimer = setInterval(loadNotifications, 60000)

  // 首次登录引导
  nextTick(() => {
    if (shouldShowFirstLoginTour()) {
      startTour()
    }
  })
})

onUnmounted(() => {
  if (notificationTimer) clearInterval(notificationTimer)
})
</script>
