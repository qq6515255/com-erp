<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <input v-model="keyword" placeholder="搜索单据号/经手人"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm w-64 focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
          @keyup.enter="handleSearch" />
        <select v-model="statusFilter"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none">
          <option value="">全部状态</option>
          <option value="DRAFT">草稿</option>
          <option value="SUBMITTED">已提交</option>
          <option value="APPROVED">已审核</option>
          <option value="CANCELLED">已作废</option>
        </select>
        <button @click="handleSearch" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">搜索</button>
      </div>
      <router-link to="/bills/delivery/create"
        class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-hover)]">
        + 新建送货单
      </router-link>
    </div>

    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">单据号</th>
            <th class="px-4 py-3 text-left font-medium">日期</th>
            <th class="px-4 py-3 text-left font-medium">客户</th>
            <th class="px-4 py-3 text-left font-medium">仓库</th>
            <th class="px-4 py-3 text-right font-medium">金额</th>
            <th class="px-4 py-3 text-center font-medium">状态</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in table.state.list" :key="item.id" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3 font-mono text-[var(--color-primary)]">{{ item.billNo }}</td>
            <td class="px-4 py-3">{{ formatDate(item.billDate) }}</td>
            <td class="px-4 py-3">{{ item.customer?.name || '-' }}</td>
            <td class="px-4 py-3">{{ item.warehouse?.name || '-' }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ formatCurrency(item.finalAmount) }}</td>
            <td class="px-4 py-3 text-center">
              <span :class="statusClass(item.status)" class="px-2 py-0.5 rounded text-xs font-medium">
                {{ statusLabel(item.status) }}
              </span>
            </td>
            <td class="px-4 py-3 space-x-2">
              <button @click="viewDetail(item)" class="text-[var(--color-primary)] hover:underline">查看</button>
              <button v-if="item.status === 'DRAFT'" @click="handleSubmit(item)" class="text-[var(--color-success)] hover:underline">提交</button>
              <button v-if="item.status === 'SUBMITTED'" @click="handleApprove(item)" class="text-[var(--color-success)] hover:underline">审核</button>
              <button v-if="['DRAFT', 'SUBMITTED'].includes(item.status)" @click="handleCancel(item)" class="text-[var(--color-destructive)] hover:underline">作废</button>
            </td>
          </tr>
          <tr v-if="table.state.list.length === 0">
            <td colspan="7" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex items-center justify-between text-sm">
      <span class="text-[var(--color-muted-foreground)]">共 {{ table.state.total }} 条</span>
      <div class="flex items-center gap-2">
        <button v-for="p in Math.min(table.state.totalPages, 10)" :key="p" @click="table.handlePageChange(p)"
          :class="['px-3 py-1 rounded', p === table.state.page ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)]']">
          {{ p }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTable } from '@/composables'
import { billApi } from '@/api'
import { formatDate, formatCurrency } from '@dream-crm/shared'

const keyword = ref('')
const statusFilter = ref('')
const table = useTable({ fetchData: (p) => billApi.list({ ...p, billType: 'DELIVERY' }) })

const statusLabels: Record<string, string> = { DRAFT: '草稿', SUBMITTED: '已提交', APPROVED: '已审核', COMPLETED: '已完成', CANCELLED: '已作废' }
const statusLabel = (s: string) => statusLabels[s] || s
const statusClass = (s: string) => ({
  'bg-gray-100 text-gray-700': s === 'DRAFT',
  'bg-blue-100 text-blue-700': s === 'SUBMITTED',
  'bg-green-100 text-green-700': s === 'APPROVED',
  'bg-red-100 text-red-700': s === 'CANCELLED',
  'bg-gray-100 text-gray-600': s === 'COMPLETED',
})

function handleSearch() {
  table.handleSearch({ keyword: keyword.value, status: statusFilter.value })
}

function viewDetail(item: any) {
  // 简化：直接 alert 显示
  alert(`单据详情: ${item.billNo}\n客户: ${item.customer?.name}\n金额: ${item.finalAmount}`)
}

async function handleSubmit(item: any) {
  if (!confirm(`确定提交单据 ${item.billNo}？`)) return
  try {
    await billApi.submit(item.id)
    table.load()
  } catch (e) { console.error('提交失败:', e) }
}

async function handleApprove(item: any) {
  if (!confirm(`确定审核单据 ${item.billNo}？审核后将自动更新库存。`)) return
  try {
    await billApi.approve(item.id)
    table.load()
  } catch (e) { console.error('审核失败:', e) }
}

async function handleCancel(item: any) {
  const reason = prompt('请输入作废原因：')
  if (reason === null) return
  try {
    await billApi.cancel(item.id, reason || undefined)
    table.load()
  } catch (e) { console.error('作废失败:', e) }
}

onMounted(() => table.load())
</script>
