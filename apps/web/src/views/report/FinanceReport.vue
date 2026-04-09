<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">财务报表</h2>
      <div class="flex items-center gap-3">
        <input v-model="startDate" type="date"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
        <span class="text-sm">至</span>
        <input v-model="endDate" type="date"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
        <button @click="loadData" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">查询</button>
      </div>
    </div>

    <!-- 核心指标 -->
    <div class="grid grid-cols-4 gap-4">
      <div class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="text-sm text-[var(--color-muted-foreground)]">应收总额</div>
        <div class="text-2xl font-bold">{{ formatCurrency(receivableTotal) }}</div>
      </div>
      <div class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="text-sm text-[var(--color-muted-foreground)]">应付总额</div>
        <div class="text-2xl font-bold">{{ formatCurrency(payableTotal) }}</div>
      </div>
      <div class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="text-sm text-[var(--color-muted-foreground)]">收款合计</div>
        <div class="text-2xl font-bold text-[var(--color-success)]">{{ formatCurrency(paymentInTotal) }}</div>
      </div>
      <div class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="text-sm text-[var(--color-muted-foreground)]">付款合计</div>
        <div class="text-2xl font-bold text-[var(--color-destructive)]">{{ formatCurrency(paymentOutTotal) }}</div>
      </div>
    </div>

    <!-- 应收明细 -->
    <div class="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
      <h3 class="text-base font-semibold mb-3">应收账款（按客户）</h3>
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-2 text-left font-medium">客户</th>
            <th class="px-4 py-2 text-right font-medium">单据总额</th>
            <th class="px-4 py-2 text-right font-medium">已付金额</th>
            <th class="px-4 py-2 text-right font-medium">未付金额</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in receivable" :key="item.customerId" class="border-t border-[var(--color-border)]">
            <td class="px-4 py-2">客户#{{ item.customerId }}</td>
            <td class="px-4 py-2 text-right font-mono">{{ formatCurrency(item.totalAmount) }}</td>
            <td class="px-4 py-2 text-right font-mono">{{ formatCurrency(item.paidAmount) }}</td>
            <td class="px-4 py-2 text-right font-mono text-[var(--color-destructive)]">{{ formatCurrency(item.unsettled) }}</td>
          </tr>
          <tr v-if="receivable.length === 0">
            <td colspan="4" class="px-4 py-4 text-center text-[var(--color-muted-foreground)]">暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 应付明细 -->
    <div class="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
      <h3 class="text-base font-semibold mb-3">应付账款（按供应商）</h3>
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-2 text-left font-medium">供应商</th>
            <th class="px-4 py-2 text-right font-medium">单据总额</th>
            <th class="px-4 py-2 text-right font-medium">已付金额</th>
            <th class="px-4 py-2 text-right font-medium">未付金额</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in payable" :key="item.supplierId" class="border-t border-[var(--color-border)]">
            <td class="px-4 py-2">供应商#{{ item.supplierId }}</td>
            <td class="px-4 py-2 text-right font-mono">{{ formatCurrency(item.totalAmount) }}</td>
            <td class="px-4 py-2 text-right font-mono">{{ formatCurrency(item.paidAmount) }}</td>
            <td class="px-4 py-2 text-right font-mono text-[var(--color-destructive)]">{{ formatCurrency(item.unsettled) }}</td>
          </tr>
          <tr v-if="payable.length === 0">
            <td colspan="4" class="px-4 py-4 text-center text-[var(--color-muted-foreground)]">暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { reportApi } from '@/api'
import dayjs from 'dayjs'

const startDate = ref(dayjs().startOf('month').format('YYYY-MM-DD'))
const endDate = ref(dayjs().endOf('month').format('YYYY-MM-DD'))
const receivable = ref<any[]>([])
const payable = ref<any[]>([])
const paymentSummary = ref<any[]>([])
const formatCurrency = (n: number) => n != null ? `¥${Number(n).toFixed(2)}` : '-'

const receivableTotal = computed(() => receivable.value.reduce((s, i) => s + Number(i.totalAmount || 0), 0))
const payableTotal = computed(() => payable.value.reduce((s, i) => s + Number(i.totalAmount || 0), 0))
const paymentInTotal = computed(() => paymentSummary.value.filter((p) => p.type === 'PAYMENT_IN').reduce((s, i) => s + Number(i.totalAmount || 0), 0))
const paymentOutTotal = computed(() => paymentSummary.value.filter((p) => p.type === 'PAYMENT_OUT').reduce((s, i) => s + Number(i.totalAmount || 0), 0))

async function loadData() {
  try {
    const res = await reportApi.finance({ startDate: startDate.value, endDate: endDate.value })
    const data = (res as any).data || res
    receivable.value = data.receivable || []
    payable.value = data.payable || []
    paymentSummary.value = data.paymentSummary || []
  } catch (e) { console.error('加载财务报表失败:', e) }
}

onMounted(() => loadData())
</script>
