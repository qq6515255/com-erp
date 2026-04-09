<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">库存报表</h2>
      <div class="flex items-center gap-3">
        <select v-model="warehouseId"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none">
          <option value="">全部仓库</option>
        </select>
        <button @click="loadData" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">查询</button>
      </div>
    </div>

    <!-- 汇总 -->
    <div class="grid grid-cols-3 gap-4">
      <div class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="text-sm text-[var(--color-muted-foreground)]">库存总成本</div>
        <div class="text-2xl font-bold">{{ formatCurrency(totalCost) }}</div>
      </div>
      <div class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="text-sm text-[var(--color-muted-foreground)]">低库存商品</div>
        <div class="text-2xl font-bold text-[var(--color-destructive)]">{{ lowStockCount }}</div>
      </div>
      <div class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="text-sm text-[var(--color-muted-foreground)]">库存项数</div>
        <div class="text-2xl font-bold">{{ reportData.length }}</div>
      </div>
    </div>

    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">商品编码</th>
            <th class="px-4 py-3 text-left font-medium">商品名称</th>
            <th class="px-4 py-3 text-left font-medium">仓库</th>
            <th class="px-4 py-3 text-right font-medium">数量</th>
            <th class="px-4 py-3 text-right font-medium">成本价</th>
            <th class="px-4 py-3 text-right font-medium">总成本</th>
            <th class="px-4 py-3 text-center font-medium">预警</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in reportData" :key="`${item.productId}-${item.warehouse?.name}`" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3 font-mono">{{ item.product?.code || '-' }}</td>
            <td class="px-4 py-3">{{ item.product?.name || '-' }}</td>
            <td class="px-4 py-3">{{ item.warehouse?.name || '-' }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ item.qty }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ formatCurrency(item.costPrice) }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ formatCurrency(item.totalCost) }}</td>
            <td class="px-4 py-3 text-center">
              <span v-if="item.isLowStock" class="text-[var(--color-destructive)]">⚠️ 低库存</span>
              <span v-else class="text-[var(--color-success)]">正常</span>
            </td>
          </tr>
          <tr v-if="reportData.length === 0">
            <td colspan="7" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { reportApi } from '@/api'

const warehouseId = ref('')
const reportData = ref<any[]>([])
const formatCurrency = (n: number) => n != null ? `¥${Number(n).toFixed(2)}` : '-'
const totalCost = computed(() => reportData.value.reduce((s, i) => s + Number(i.totalCost || 0), 0))
const lowStockCount = computed(() => reportData.value.filter((i) => i.isLowStock).length)

async function loadData() {
  try {
    const res = await reportApi.inventory({ warehouseId: warehouseId.value || undefined })
    reportData.value = Array.isArray(res) ? res : (res as any).data || []
  } catch (e) { console.error('加载库存报表失败:', e) }
}

onMounted(() => loadData())
</script>
