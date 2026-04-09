<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">对账管理</h2>
      <div class="flex items-center gap-3">
        <select v-model="reconType"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none">
          <option value="customer">客户对账</option>
          <option value="supplier">供应商对账</option>
        </select>
        <input v-model="startDate" type="date"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
        <span class="text-sm">至</span>
        <input v-model="endDate" type="date"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
        <button @click="loadData" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">查询</button>
      </div>
    </div>

    <!-- 汇总卡片 -->
    <div class="grid grid-cols-3 gap-4">
      <div class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="text-sm text-[var(--color-muted-foreground)]">总金额</div>
        <div class="text-2xl font-bold">{{ formatCurrency(summary.totalAmount) }}</div>
      </div>
      <div class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="text-sm text-[var(--color-muted-foreground)]">已付金额</div>
        <div class="text-2xl font-bold text-[var(--color-success)]">{{ formatCurrency(summary.paidAmount) }}</div>
      </div>
      <div class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="text-sm text-[var(--color-muted-foreground)]">未付金额</div>
        <div class="text-2xl font-bold text-[var(--color-destructive)]">{{ formatCurrency(summary.unsettled) }}</div>
      </div>
    </div>

    <!-- 对账明细表 -->
    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">{{ reconType === 'customer' ? '客户' : '供应商' }}</th>
            <th class="px-4 py-3 text-right font-medium">单据总额</th>
            <th class="px-4 py-3 text-right font-medium">已付金额</th>
            <th class="px-4 py-3 text-right font-medium">未付金额</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in list" :key="item.customerId || item.supplierId" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3">{{ item.customer?.name || item.supplier?.name || `ID: ${item.customerId || item.supplierId}` }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ formatCurrency(item.totalAmount) }}</td>
            <td class="px-4 py-3 text-right font-mono text-[var(--color-success)]">{{ formatCurrency(item.paidAmount) }}</td>
            <td class="px-4 py-3 text-right font-mono text-[var(--color-destructive)]">{{ formatCurrency(item.unsettled) }}</td>
          </tr>
          <tr v-if="list.length === 0">
            <td colspan="4" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">暂无数据，请选择时间范围后查询</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { reportApi } from '@/api'
import dayjs from 'dayjs'

const reconType = ref('customer')
const startDate = ref(dayjs().startOf('month').format('YYYY-MM-DD'))
const endDate = ref(dayjs().endOf('month').format('YYYY-MM-DD'))
const list = ref<any[]>([])
const summary = reactive({ totalAmount: 0, paidAmount: 0, unsettled: 0 })

const formatCurrency = (n: number) => n != null ? `¥${Number(n).toFixed(2)}` : '-'

async function loadData() {
  try {
    const res = await reportApi.finance({ startDate: startDate.value, endDate: endDate.value })
    const data = (res as any).data || res
    if (reconType.value === 'customer') {
      list.value = (data.receivable || []).map((r: any) => ({
        ...r,
        customer: r.customerId ? { name: `客户#${r.customerId}` } : null,
      }))
    } else {
      list.value = (data.payable || []).map((r: any) => ({
        ...r,
        supplier: r.supplierId ? { name: `供应商#${r.supplierId}` } : null,
      }))
    }
    summary.totalAmount = list.value.reduce((s, i) => s + Number(i.totalAmount || 0), 0)
    summary.paidAmount = list.value.reduce((s, i) => s + Number(i.paidAmount || 0), 0)
    summary.unsettled = list.value.reduce((s, i) => s + Number(i.unsettled || 0), 0)
  } catch (e) { console.error('加载对账数据失败:', e) }
}

onMounted(() => loadData())
</script>
