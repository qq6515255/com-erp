<template>
  <div class="flex h-screen bg-[var(--color-background)]">
    <!-- 侧边栏 -->
    <aside
      :class="[
        'bg-[var(--color-card)] border-r border-[var(--color-border)] flex flex-col transition-all duration-300',
        appStore.sidebarCollapsed ? 'w-16' : 'w-56'
      ]"
    >
      <!-- Logo -->
      <div class="h-14 flex items-center justify-center border-b border-[var(--color-border)]">
        <h1 v-if="!appStore.sidebarCollapsed" class="text-lg font-bold text-[var(--color-primary)]">
          Dream-CRM
        </h1>
        <span v-else class="text-lg font-bold text-[var(--color-primary)]">D</span>
      </div>

      <!-- 导航菜单 -->
      <nav class="flex-1 overflow-y-auto py-2">
        <template v-for="group in filteredMenuGroups" :key="group.label">
          <div v-if="!appStore.sidebarCollapsed" class="px-4 py-2 text-xs text-[var(--color-muted-foreground)] uppercase tracking-wider">
            {{ group.label }}
          </div>
          <router-link
            v-for="item in group.items"
            :key="item.path"
            :to="item.path"
            class="flex items-center px-4 py-2 text-sm hover:bg-[var(--color-muted)] transition-colors"
            active-class="bg-[var(--color-primary-light)] text-[var(--color-primary)]"
          >
            <span class="mr-3">{{ item.icon }}</span>
            <span v-if="!appStore.sidebarCollapsed">{{ item.title }}</span>
          </router-link>
        </template>
      </nav>
    </aside>

    <!-- 主内容区 -->
    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- 顶栏 -->
      <header class="h-14 flex items-center justify-between px-6 border-b border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="flex items-center gap-4">
          <button @click="appStore.toggleSidebar" class="text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]">
            ☰
          </button>
          <h2 class="text-base font-medium">{{ currentTitle }}</h2>
        </div>
        <div class="flex items-center gap-4">
          <!-- 主题切换 -->
          <button @click="toggleTheme" class="text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] text-lg" title="切换主题">
            {{ appStore.theme === 'dark' ? '☀️' : '🌙' }}
          </button>
          <!-- 通知铃铛 -->
          <div class="relative">
            <button @click="showNotifications = !showNotifications"
              class="text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] text-lg relative" title="通知">
              🔔
              <span v-if="unreadCount > 0"
                class="absolute -top-1 -right-1 w-4 h-4 bg-[var(--color-destructive)] text-white text-[10px] rounded-full flex items-center justify-center">
                {{ unreadCount > 9 ? '9+' : unreadCount }}
              </span>
            </button>
            <!-- 通知下拉面板 -->
            <div v-if="showNotifications"
              class="absolute right-0 top-10 w-80 bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl shadow-lg z-50">
              <div class="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
                <span class="font-medium text-sm">通知</span>
                <button @click="markAllRead" class="text-xs text-[var(--color-primary)] hover:underline">全部已读</button>
              </div>
              <div class="max-h-64 overflow-y-auto">
                <div v-for="n in notifications" :key="n.id"
                  :class="['px-4 py-3 border-b border-[var(--color-border)] hover:bg-[var(--color-muted)] cursor-pointer', !n.isRead && 'bg-[var(--color-primary-light)]']"
                  @click="handleNotificationClick(n)">
                  <div class="text-sm font-medium">{{ n.title }}</div>
                  <div class="text-xs text-[var(--color-muted-foreground)] mt-1">{{ n.content }}</div>
                  <div class="text-xs text-[var(--color-muted-foreground)] mt-1">{{ formatTime(n.createdAt) }}</div>
                </div>
                <div v-if="notifications.length === 0" class="px-4 py-6 text-center text-sm text-[var(--color-muted-foreground)]">
                  暂无通知
                </div>
              </div>
            </div>
          </div>
          <!-- 用户菜单 -->
          <div class="relative">
            <button @click="showUserMenu = !showUserMenu"
              class="flex items-center gap-2 text-sm text-[var(--color-foreground)] hover:text-[var(--color-primary)]">
              <div class="w-7 h-7 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-xs font-medium">
                {{ (authStore.user?.realName || authStore.user?.username || '?')[0] }}
              </div>
              <span class="hidden md:inline">{{ authStore.user?.realName || authStore.user?.username }}</span>
            </button>
            <!-- 用户下拉菜单 -->
            <div v-if="showUserMenu"
              class="absolute right-0 top-10 w-48 bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl shadow-lg z-50 py-1">
              <div class="px-4 py-2 border-b border-[var(--color-border)]">
                <div class="text-sm font-medium">{{ authStore.user?.realName || authStore.user?.username }}</div>
                <div class="text-xs text-[var(--color-muted-foreground)]">{{ authStore.user?.username }}</div>
              </div>
              <button @click="showUserMenu = false; router.push('/system/users')"
                class="w-full text-left px-4 py-2 text-sm hover:bg-[var(--color-muted)]">个人设置</button>
              <button @click="handleLogout"
                class="w-full text-left px-4 py-2 text-sm text-[var(--color-destructive)] hover:bg-[var(--color-muted)]">退出登录</button>
            </div>
          </div>
        </div>
      </header>

      <!-- 页面内容 -->
      <main class="flex-1 overflow-y-auto p-6">
        <router-view />
      </main>
    </div>
  </div>

  <!-- 点击遮罩关闭下拉 -->
  <div v-if="showNotifications || showUserMenu" class="fixed inset-0 z-40" @click="showNotifications = false; showUserMenu = false"></div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import { notificationApi } from '@/api'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

const currentTitle = computed(() => (route.meta.title as string) || '')

// 通知相关
const showNotifications = ref(false)
const showUserMenu = ref(false)
const notifications = ref<any[]>([])
const unreadCount = ref(0)
let notificationTimer: ReturnType<typeof setInterval> | null = null

// 菜单定义（含权限标记）
const menuGroups = [
  {
    label: '概览',
    items: [
      { path: '/', title: '经营看板', icon: '📊', permission: '' },
    ],
  },
  {
    label: '商品',
    items: [
      { path: '/products', title: '商品管理', icon: '📦', permission: 'product:view' },
      { path: '/categories', title: '商品分类', icon: '🏷️', permission: 'product:view' },
    ],
  },
  {
    label: '往来',
    items: [
      { path: '/customers', title: '客户管理', icon: '👥', permission: 'customer:view' },
      { path: '/suppliers', title: '供应商管理', icon: '🏭', permission: 'supplier:view' },
    ],
  },
  {
    label: '仓库',
    items: [
      { path: '/warehouses', title: '仓库管理', icon: '🏠', permission: 'warehouse:view' },
      { path: '/inventory', title: '库存查询', icon: '📋', permission: 'inventory:view' },
      { path: '/inventory-alerts', title: '库存预警', icon: '⚠️', permission: 'inventory:view' },
    ],
  },
  {
    label: '单据',
    items: [
      { path: '/bills/delivery', title: '送货单', icon: '🚚', permission: 'delivery:view' },
      { path: '/bills/sales-order', title: '销售订单', icon: '📤', permission: 'sales-order:view' },
      { path: '/bills/sales-return', title: '销售退货', icon: '↩️', permission: 'sales-return:view' },
      { path: '/bills/quotation', title: '报价单', icon: '📝', permission: 'quotation:view' },
      { path: '/bills/purchase-order', title: '采购订单', icon: '📥', permission: 'purchase-order:view' },
      { path: '/bills/purchase-in', title: '采购入仓', icon: '📥', permission: 'purchase-in:view' },
      { path: '/bills/purchase-return', title: '采购退货', icon: '↩️', permission: 'purchase-return:view' },
      { path: '/bills/stock-in', title: '入仓单', icon: '📥', permission: 'stock-in:view' },
      { path: '/bills/stock-out', title: '出仓单', icon: '📤', permission: 'stock-out:view' },
      { path: '/bills/stock-surplus', title: '报溢单', icon: '➕', permission: 'stock-surplus:view' },
      { path: '/bills/stock-loss', title: '报损单', icon: '➖', permission: 'stock-loss:view' },
      { path: '/bills/assembly', title: '组装单', icon: '🔧', permission: 'assembly:view' },
    ],
  },
  {
    label: '财务',
    items: [
      { path: '/payments', title: '收付款', icon: '💰', permission: 'payment:view' },
      { path: '/reconciliation', title: '对账管理', icon: '🧾', permission: 'payment:view' },
    ],
  },
  {
    label: '报表',
    items: [
      { path: '/reports/sales', title: '销售报表', icon: '📈', permission: 'report:sales' },
      { path: '/reports/inventory', title: '库存报表', icon: '📊', permission: 'report:inventory' },
      { path: '/reports/finance', title: '财务报表', icon: '💹', permission: 'report:finance' },
    ],
  },
  {
    label: '系统',
    items: [
      { path: '/system/users', title: '用户管理', icon: '👤', permission: 'system:user-manage' },
      { path: '/system/roles', title: '角色管理', icon: '🔑', permission: 'system:role-manage' },
      { path: '/system/audit-log', title: '操作日志', icon: '📜', permission: 'system:audit-log' },
      { path: '/system/config', title: '系统配置', icon: '⚙️', permission: 'system:config' },
    ],
  },
]

// 权限过滤菜单
const filteredMenuGroups = computed(() => {
  const isAdmin = authStore.permissions.includes('system:user-manage')
  return menuGroups
    .map(group => ({
      ...group,
      items: group.items.filter(item => {
        // 管理员看所有菜单
        if (isAdmin) return true
        // 无权限要求的菜单都显示
        if (!item.permission) return true
        // 检查权限
        return authStore.hasPermission(item.permission)
      }),
    }))
    .filter(group => group.items.length > 0)
})

// 通知相关方法
async function loadNotifications() {
  try {
    const res = await notificationApi.list({ pageSize: 10 })
    const data = (res as any).data || res
    notifications.value = data.list || data || []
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
  } catch {
    // 忽略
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
  showNotifications.value = false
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
  showUserMenu.value = false
  authStore.logout()
  router.push('/login')
}

onMounted(() => {
  // 恢复用户信息
  authStore.fetchUserInfo()
  // 加载通知
  loadNotifications()
  // 定时刷新通知
  notificationTimer = setInterval(loadNotifications, 60000)
})

onUnmounted(() => {
  if (notificationTimer) clearInterval(notificationTimer)
})
</script>
