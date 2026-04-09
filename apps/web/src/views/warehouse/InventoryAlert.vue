<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">库存预警</h2>
      <button @click="checkAlerts" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">🔄 检查预警</button>
    </div>

    <div class="grid grid-cols-3 gap-4">
      <div class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="text-sm text-[var(--color-muted-foreground)]">待处理</div>
        <div class="text-2xl font-bold text-[var(--color-destructive)]">{{ pendingCount }}</div>
      </div>
      <div class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="text-sm text-[var(--color-muted-foreground)]">已处理</div>
        <div class="text-2xl font-bold text-[var(--color-success)]">{{ resolvedCount }}</div>
      </div>
      <div class="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
        <div class="text-sm text-[var(--color-muted-foreground)]">总计</div>
        <div class="text-2xl font-bold">{{ table.state.total }}</div>
      </div>
    </div>

    <div class="flex items-center gap-3">
      <select v-model="statusFilter"
        class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none">
        <option value="">全部状态</option>
        <option value="PENDING">待处理</option>
        <option value="RESOLVED">已处理</option>
        <option value="IGNORED">已忽略</option>
      </select>
      <button @click="handleSearch" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">搜索</button>
    </div>

    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">商品</th>
            <th class="px-4 py-3 text-left font-medium">仓库</th>
            <th class="px-4 py-3 text-right font-medium">当前库存</th>
            <th class="px-4 py-3 text-right font-medium">安全库存</th>
            <th class="px-4 py-3 text-left font-medium">建议</th>
            <th class="px-4 py-3 text-center font-medium">状态</th>
            <th class="px-4 py-3 text-left font-medium">时间</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in table.state.list" :key="item.id" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3">{{ item.product?.name }} <span class="text-xs text-[var(--color-muted-foreground)]">{{ item.product?.code }}</span></td>
            <td class="px-4 py-3">{{ item.warehouse?.name || '-' }}</td>
            <td class="px-4 py-3 text-right font-mono text-[var(--color-destructive)]">{{ item.currentQty }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ item.safeQty }}</td>
            <td class="px-4 py-3 text-[var(--color-muted-foreground)]">{{ item.suggestAction || '-' }}</td>
            <td class="px-4 py-3 text-center">
              <span :class="alertStatusClass(item.status)" class="px-2 py-0.5 rounded text-xs font-medium">
                {{ alertStatusLabel(item.status) }}
              </span>
            </td>
            <td class="px-4 py-3 text-[var(--color-muted-foreground)]">{{ formatDate(item.createdAt) }}</td>
          </tr>
          <tr v-if="table.state.list.length === 0">
            <td colspan="7" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">暂无预警</td>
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
import { ref, computed, onMounted } from 'vue'
import { useTable } from '@/composables'
import { inventoryApi } from '@/api'
import dayjs from 'dayjs'

const statusFilter = ref('')
const table = useTable({ fetchData: inventoryApi.alerts })

const pendingCount = computed(() => table.state.list.filter((i: any) => i.status === 'PENDING').length)
const resolvedCount = computed(() => table.state.list.filter((i: any) => i.status === 'RESOLVED').length)

const alertStatusLabel = (s: string) => ({ PENDING: '待处理', RESOLVED: '已处理', IGNORED: '已忽略' }[s] || s)
const alertStatusClass = (s: string) => ({
  'bg-yellow-100 text-yellow-700': s === 'PENDING',
  'bg-green-100 text-green-700': s === 'RESOLVED',
  'bg-gray-100 text-gray-600': s === 'IGNORED',
})

function formatDate(d: string) { return d ? dayjs(d).format('YYYY-MM-DD HH:mm') : '-' }
function handleSearch() { table.handleSearch({ status: statusFilter.value }) }

async function checkAlerts() {
  try {
    const res = await inventoryApi.checkAlerts()
    alert(`预警检查完成：${(res as any).data?.message || (res as any).message || '已检查'}`)
    table.load()
  } catch (e) { console.error('检查预警失败:', e) }
}

onMounted(() => table.load())
</script>
