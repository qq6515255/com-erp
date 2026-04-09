<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">操作日志</h2>
      <div class="flex items-center gap-3">
        <input v-model="keyword" placeholder="搜索模块/操作"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm w-64 focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
          @keyup.enter="handleSearch" />
        <select v-model="moduleFilter"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none">
          <option value="">全部模块</option>
          <option value="product">商品</option>
          <option value="customer">客户</option>
          <option value="supplier">供应商</option>
          <option value="bill">单据</option>
          <option value="payment">收付款</option>
          <option value="user">用户</option>
          <option value="role">角色</option>
        </select>
        <button @click="handleSearch" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">搜索</button>
      </div>
    </div>

    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">时间</th>
            <th class="px-4 py-3 text-left font-medium">模块</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
            <th class="px-4 py-3 text-left font-medium">操作人</th>
            <th class="px-4 py-3 text-left font-medium">目标</th>
            <th class="px-4 py-3 text-left font-medium">IP</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in table.state.list" :key="item.id" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3 text-[var(--color-muted-foreground)]">{{ formatDate(item.createdAt) }}</td>
            <td class="px-4 py-3">
              <span class="px-2 py-0.5 bg-[var(--color-muted)] rounded text-xs">{{ item.module }}</span>
            </td>
            <td class="px-4 py-3 font-medium">{{ item.action }}</td>
            <td class="px-4 py-3">{{ item.user?.realName || item.user?.username || '-' }}</td>
            <td class="px-4 py-3 text-[var(--color-muted-foreground)]">
              {{ item.targetType ? `${item.targetType}#${item.targetId}` : '-' }}
            </td>
            <td class="px-4 py-3 font-mono text-xs">{{ item.ip || '-' }}</td>
          </tr>
          <tr v-if="table.state.list.length === 0">
            <td colspan="6" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">暂无日志</td>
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
import { auditLogApi } from '@/api'
import dayjs from 'dayjs'

const keyword = ref('')
const moduleFilter = ref('')
const table = useTable({ fetchData: auditLogApi.list })

const formatDate = (d: string) => d ? dayjs(d).format('YYYY-MM-DD HH:mm:ss') : '-'

function handleSearch() { table.handleSearch({ keyword: keyword.value, module: moduleFilter.value }) }

onMounted(() => table.load())
</script>
