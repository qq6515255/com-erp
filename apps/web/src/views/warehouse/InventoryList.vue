<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <input v-model="keyword" placeholder="搜索商品编码/名称"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm w-64 focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
          @keyup.enter="handleSearch" />
        <button @click="handleSearch" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">搜索</button>
      </div>
      <div class="flex items-center gap-2">
        <label class="text-sm text-[var(--color-muted-foreground)]">视图：</label>
        <button @click="viewMode = 'detail'" :class="['px-3 py-1 rounded text-sm', viewMode === 'detail' ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)]']">明细</button>
        <button @click="viewMode = 'summary'" :class="['px-3 py-1 rounded text-sm', viewMode === 'summary' ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)]']">汇总</button>
      </div>
    </div>

    <!-- 汇总视图 -->
    <div v-if="viewMode === 'summary'" class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">编码</th>
            <th class="px-4 py-3 text-left font-medium">名称</th>
            <th class="px-4 py-3 text-left font-medium">规格</th>
            <th class="px-4 py-3 text-left font-medium">单位</th>
            <th class="px-4 py-3 text-right font-medium">总数量</th>
            <th class="px-4 py-3 text-right font-medium">均价</th>
            <th class="px-4 py-3 text-right font-medium">总成本</th>
            <th class="px-4 py-3 text-center font-medium">预警</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in summaryData" :key="item.productId" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3 font-mono">{{ item.code }}</td>
            <td class="px-4 py-3">{{ item.name }}</td>
            <td class="px-4 py-3 text-[var(--color-muted-foreground)]">{{ item.spec || '-' }}</td>
            <td class="px-4 py-3">{{ item.unit || '-' }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ item.totalQty }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ formatAmount(item.avgCost) }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ formatCurrency(item.totalCost) }}</td>
            <td class="px-4 py-3 text-center">
              <span v-if="item.isLowStock" class="text-[var(--color-warning)]">⚠️ 低库存</span>
              <span v-else class="text-[var(--color-success)]">正常</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 明细视图 -->
    <div v-else class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">商品</th>
            <th class="px-4 py-3 text-left font-medium">仓库</th>
            <th class="px-4 py-3 text-left font-medium">单位</th>
            <th class="px-4 py-3 text-right font-medium">数量</th>
            <th class="px-4 py-3 text-right font-medium">可用量</th>
            <th class="px-4 py-3 text-right font-medium">成本价</th>
            <th class="px-4 py-3 text-right font-medium">总成本</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in table.state.list" :key="item.id" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3">{{ item.product?.name }} <span class="text-xs text-[var(--color-muted-foreground)]">{{ item.product?.code }}</span></td>
            <td class="px-4 py-3">{{ item.warehouse?.name }}</td>
            <td class="px-4 py-3">{{ item.unit?.shortName || item.unit?.name }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ item.qty }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ item.availableQty }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ formatAmount(item.costPrice) }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ formatCurrency(item.totalCost) }}</td>
          </tr>
          <tr v-if="table.state.list.length === 0">
            <td colspan="7" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useTable } from '@/composables'
import { inventoryApi } from '@/api'
import { formatAmount, formatCurrency } from '@dream-crm/shared'

const keyword = ref('')
const viewMode = ref<'detail' | 'summary'>('summary')
const summaryData = ref<any[]>([])

const table = useTable({ fetchData: inventoryApi.list })

function handleSearch() {
  if (viewMode.value === 'summary') {
    loadSummary()
  } else {
    table.handleSearch({ keyword: keyword.value })
  }
}

async function loadSummary() {
  try {
    const res = await inventoryApi.summary({ keyword: keyword.value })
    summaryData.value = (res.data || res).list || []
  } catch (e) { console.error('加载汇总数据失败:', e) }
}

onMounted(() => {
  loadSummary()
  table.load()
})

watch(viewMode, () => {
  if (viewMode.value === 'summary') loadSummary()
  else table.load()
})
</script>
