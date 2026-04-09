<template>
  <div class="space-y-6">
    <!-- 统计卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="card in statCards" :key="card.label"
        class="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] hover:shadow-lg transition-shadow">
        <div class="flex items-center justify-between">
          <span class="text-sm text-[var(--color-muted-foreground)]">{{ card.label }}</span>
          <span class="text-2xl">{{ card.icon }}</span>
        </div>
        <div class="mt-2 text-2xl font-bold text-[var(--color-foreground)]">{{ card.value }}</div>
        <div v-if="card.sub" class="mt-1 text-xs text-[var(--color-muted-foreground)]">{{ card.sub }}</div>
      </div>
    </div>

    <!-- 销售趋势图 -->
    <div class="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
      <h3 class="text-base font-semibold mb-4">近7天销售趋势</h3>
      <div class="flex items-end gap-2 h-40">
        <div v-for="(item, i) in overview.salesTrend || []" :key="i" class="flex-1 flex flex-col items-center gap-1">
          <div class="w-full rounded-t bg-[var(--color-primary)] transition-all"
            :style="{ height: barHeight(item.amount) + 'px' }" />
          <span class="text-xs text-[var(--color-muted-foreground)]">{{ item.date.slice(5) }}</span>
        </div>
      </div>
    </div>

    <!-- 快捷操作 -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <router-link v-for="action in quickActions" :key="action.path" :to="action.path"
        class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-primary)] transition-colors flex items-center gap-3">
        <span class="text-2xl">{{ action.icon }}</span>
        <div>
          <div class="font-medium text-[var(--color-foreground)]">{{ action.title }}</div>
          <div class="text-xs text-[var(--color-muted-foreground)]">{{ action.desc }}</div>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { dashboardApi } from '@/api'
import { formatCurrency } from '@dream-crm/shared'

const overview = ref<any>({})
const loading = ref(true)

const statCards = computed(() => [
  { label: '商品总数', value: overview.value.totalProducts || 0, icon: '📦', sub: '' },
  { label: '客户总数', value: overview.value.totalCustomers || 0, icon: '👥', sub: '' },
  { label: '本月销售额', value: formatCurrency(overview.value.monthSalesAmount || 0), icon: '💰', sub: `环比 ${overview.value.salesGrowthRate || '0%'}` },
  { label: '库存预警', value: overview.value.inventoryAlerts || 0, icon: '⚠️', sub: overview.value.inventoryAlerts > 0 ? '请及时处理' : '一切正常' },
])

const quickActions = [
  { path: '/bills/delivery', icon: '🚚', title: '新建送货单', desc: '快速创建送货单' },
  { path: '/bills/purchase-in', icon: '📥', title: '采购入仓', desc: '录入采购入库' },
  { path: '/inventory', icon: '📋', title: '库存查询', desc: '查看实时库存' },
]

function barHeight(amount: number) {
  const maxAmount = Math.max(...(overview.value.salesTrend || []).map((i: any) => i.amount), 1)
  return Math.max(4, (amount / maxAmount) * 120)
}

onMounted(async () => {
  try {
    const res = await dashboardApi.overview()
    overview.value = res.data || res
  } catch (e) {
    console.error('加载看板数据失败:', e)
  } finally {
    loading.value = false
  }
})
</script>
