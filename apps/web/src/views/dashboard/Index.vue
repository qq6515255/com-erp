<template>
  <div class="space-y-6">
    <!-- 统计卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card v-for="card in statCards" :key="card.label">
        <CardHeader class="flex flex-row items-center justify-between pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">{{ card.label }}</CardTitle>
          <component :is="card.icon" class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ card.value }}</div>
          <p v-if="card.sub" class="text-xs text-muted-foreground mt-1">{{ card.sub }}</p>
        </CardContent>
      </Card>
    </div>

    <!-- 图表区域 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- 销售趋势图 -->
      <Card>
        <CardHeader>
          <CardTitle class="text-base">近7天销售趋势</CardTitle>
        </CardHeader>
        <CardContent>
          <SalesTrendChart
            :data="overview.salesTrend || []"
            :height="280"
            :loading="loading"
          />
        </CardContent>
      </Card>

      <!-- 库存分布图 -->
      <Card>
        <CardHeader>
          <CardTitle class="text-base">库存分布</CardTitle>
        </CardHeader>
        <CardContent>
          <InventoryChart
            :data="overview.inventoryDistribution || []"
            :height="280"
            :loading="loading"
            type="pie"
          />
        </CardContent>
      </Card>

      <!-- 收付款统计图 -->
      <Card class="lg:col-span-2">
        <CardHeader>
          <CardTitle class="text-base">收付款统计</CardTitle>
        </CardHeader>
        <CardContent>
          <PaymentChart
            :data="overview.paymentStats || []"
            :height="280"
            :loading="loading"
          />
        </CardContent>
      </Card>
    </div>

    <!-- 快捷操作 -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <router-link v-for="action in quickActions" :key="action.path" :to="action.path"
        class="flex items-center gap-3 p-4 rounded-xl border bg-card hover:border-primary transition-colors cursor-pointer">
        <component :is="action.icon" class="h-5 w-5 text-primary" />
        <div>
          <div class="font-medium">{{ action.title }}</div>
          <div class="text-xs text-muted-foreground">{{ action.desc }}</div>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { dashboardApi } from '@/api'
import { formatCurrency } from '@dream-crm/shared'
import { toast } from 'vue-sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, Users, DollarSign, AlertTriangle, Truck, ArrowDownToLine, ClipboardList } from 'lucide-vue-next'
import SalesTrendChart from '@/components/charts/SalesTrendChart.vue'
import InventoryChart from '@/components/charts/InventoryChart.vue'
import PaymentChart from '@/components/charts/PaymentChart.vue'

const overview = ref<any>({})
const loading = ref(true)

const statCards = computed(() => [
  { label: '商品总数', value: overview.value.totalProducts || 0, icon: Package, sub: '' },
  { label: '客户总数', value: overview.value.totalCustomers || 0, icon: Users, sub: '' },
  { label: '本月销售额', value: formatCurrency(overview.value.monthSalesAmount || 0), icon: DollarSign, sub: `环比 ${overview.value.salesGrowthRate || '0%'}` },
  { label: '库存预警', value: overview.value.inventoryAlerts || 0, icon: AlertTriangle, sub: overview.value.inventoryAlerts > 0 ? '请及时处理' : '一切正常' },
])

const quickActions = [
  { path: '/bills/delivery', icon: Truck, title: '新建送货单', desc: '快速创建送货单' },
  { path: '/bills/purchase-in', icon: ArrowDownToLine, title: '采购入仓', desc: '录入采购入库' },
  { path: '/inventory', icon: ClipboardList, title: '库存查询', desc: '查看实时库存' },
]

onMounted(async () => {
  try {
    const res = await dashboardApi.overview()
    overview.value = res
  } catch {
    toast.error('加载看板数据失败')
  } finally {
    loading.value = false
  }
})
</script>
