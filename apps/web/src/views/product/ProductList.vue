<template>
  <div class="space-y-4">
    <!-- 搜索栏 -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <input v-model="keyword" placeholder="搜索商品编码/名称/拼音/条码"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm w-72 focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
          @keyup.enter="handleSearch" />
        <button @click="handleSearch"
          class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-hover)]">
          搜索
        </button>
        <button @click="resetSearch"
          class="px-4 py-2 border border-[var(--color-border)] rounded-lg text-sm hover:bg-[var(--color-muted)]">
          重置
        </button>
      </div>
      <router-link to="/products/create"
        class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-hover)]">
        + 新建商品
      </router-link>
    </div>

    <!-- 表格 -->
    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">编码</th>
            <th class="px-4 py-3 text-left font-medium">名称</th>
            <th class="px-4 py-3 text-left font-medium">规格</th>
            <th class="px-4 py-3 text-left font-medium">分类</th>
            <th class="px-4 py-3 text-left font-medium">单位</th>
            <th class="px-4 py-3 text-left font-medium">状态</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in table.state.list" :key="item.id" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)] transition-colors">
            <td class="px-4 py-3 font-mono">{{ item.code }}</td>
            <td class="px-4 py-3">{{ item.name }}</td>
            <td class="px-4 py-3 text-[var(--color-muted-foreground)]">{{ item.spec || '-' }}</td>
            <td class="px-4 py-3">{{ item.category?.name || '-' }}</td>
            <td class="px-4 py-3">{{ item.defaultUnit?.shortName || '-' }}</td>
            <td class="px-4 py-3">
              <span :class="item.status ? 'text-[var(--color-success)]' : 'text-[var(--color-destructive)]'">
                {{ item.status ? '启用' : '停用' }}
              </span>
            </td>
            <td class="px-4 py-3 space-x-2">
              <router-link :to="`/products/${item.id}/edit`" class="text-[var(--color-primary)] hover:underline">编辑</router-link>
              <button @click="handleDelete(item)" class="text-[var(--color-destructive)] hover:underline">删除</button>
            </td>
          </tr>
          <tr v-if="!table.state.loading && table.state.list.length === 0">
            <td colspan="7" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分页 -->
    <div class="flex items-center justify-between text-sm">
      <span class="text-[var(--color-muted-foreground)]">共 {{ table.state.total }} 条</span>
      <div class="flex items-center gap-2">
        <button v-for="p in table.state.totalPages" :key="p" @click="table.handlePageChange(p)"
          :class="['px-3 py-1 rounded', p === table.state.page ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)] hover:bg-[var(--color-muted)]']">
          {{ p }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTable } from '@/composables'
import { productApi } from '@/api'

const keyword = ref('')
const table = useTable({ fetchData: productApi.list })

function handleSearch() {
  table.handleSearch({ keyword: keyword.value })
}

function resetSearch() {
  keyword.value = ''
  table.resetSearch()
}

async function handleDelete(item: any) {
  if (!confirm(`确定要删除商品「${item.name}」吗？`)) return
  try {
    await productApi.delete(item.id)
    table.load()
  } catch (e) {
    console.error('删除失败:', e)
  }
}

onMounted(() => table.load())
</script>
