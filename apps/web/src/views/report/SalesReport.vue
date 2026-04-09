<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">销售报表</h2>
      <div class="flex items-center gap-3">
        <select v-model="groupBy"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none">
          <option value="product">按商品</option>
          <option value="customer">按客户</option>
        </select>
        <input v-model="startDate" type="date"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
        <span class="text-sm">至</span>
        <input v-model="endDate" type="date"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
        <button @click="loadData" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">查询</button>
      </div>
    </div>

    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table v-if="groupBy === 'product'" class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">商品编码</th>
            <th class="px-4 py-3 text-left font-medium">商品名称</th>
            <th class="px-4 py-3 text-left font-medium">规格</th>
            <th class="px-4 py-3 text-right font-medium">销量</th>
            <th class="px-4 py-3 text-right font-medium">销售额</th>
            <th class="px-4 py-3 text-right font-medium">税额</th>
            <th class="px-4 py-3 text-right font-medium">单据数</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in reportData" :key="item.productId" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3 font-mono">{{ item.product?.code || '-' }}</td>
            <td class="px-4 py-3">{{ item.product?.name || '-' }}</td>
            <td class="px-4 py-3 text-[var(--color-muted-foreground)]">{{ item.product?.spec || '-' }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ item.totalQty }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ formatCurrency(item.totalAmount) }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ formatCurrency(item.totalTax) }}</td>
            <td class="px-4 py-3 text-right">{{ item.billCount }}</td>
          </tr>
          <tr v-if="reportData.length === 0">
            <td colspan="7" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">请选择时间范围后查询</td>
          </tr>
        </tbody>
      </table>
      <table v-else class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">客户编码</th>
            <th class="px-4 py-3 text-left font-medium">客户名称</th>
            <th class="px-4 py-3 text-right font-medium">销售额</th>
            <th class="px-4 py-3 text-right font-medium">税额</th>
            <th class="px-4 py-3 text-right font-medium">单据数</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in reportData" :key="item.customerId" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3 font-mono">{{ item.customer?.code || '-' }}</td>
            <td class="px-4 py-3">{{ item.customer?.name || '-' }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ formatCurrency(item.finalAmount) }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ formatCurrency(item.taxAmount) }}</td>
            <td class="px-4 py-3 text-right">{{ item.billCount }}</td>
          </tr>
          <tr v-if="reportData.length === 0">
            <td colspan="5" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">请选择时间范围后查询</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { reportApi } from '@/api'
import dayjs from 'dayjs'

const groupBy = ref('product')
const startDate = ref(dayjs().startOf('month').format('YYYY-MM-DD'))
const endDate = ref(dayjs().endOf('month').format('YYYY-MM-DD'))
const reportData = ref<any[]>([])
const formatCurrency = (n: number) => n != null ? `¥${Number(n).toFixed(2)}` : '-'

async function loadData() {
  try {
    const res = await reportApi.sales({ startDate: startDate.value, endDate: endDate.value, groupBy: groupBy.value })
    reportData.value = Array.isArray(res) ? res : (res as any).data || []
  } catch (e) { console.error('加载销售报表失败:', e) }
}

onMounted(() => loadData())
</script>
