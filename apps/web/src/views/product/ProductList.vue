<template>
  <div class="space-y-4">
    <!-- 搜索栏 -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Input v-model="keyword" placeholder="搜索商品编码/名称/拼音/条码" class="w-72"
          @keyup.enter="handleSearch" />
        <Button @click="handleSearch" size="sm">搜索</Button>
        <Button @click="resetSearch" variant="outline" size="sm">重置</Button>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="handleExport"><Download class="mr-2 h-4 w-4" />导出</Button>
        <Button as-child>
          <router-link to="/products/create">
            <Plus class="mr-2 h-4 w-4" />
            新建商品
          </router-link>
        </Button>
      </div>
    </div>

    <!-- 表格 -->
    <div class="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>编码</TableHead>
            <TableHead>名称</TableHead>
            <TableHead>规格</TableHead>
            <TableHead>分类</TableHead>
            <TableHead>单位</TableHead>
            <TableHead>状态</TableHead>
            <TableHead class="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-mono">{{ item.code }}</TableCell>
            <TableCell class="font-medium">{{ item.name }}</TableCell>
            <TableCell class="text-muted-foreground">{{ item.spec || '-' }}</TableCell>
            <TableCell>{{ item.category?.name || '-' }}</TableCell>
            <TableCell>{{ item.defaultUnit?.shortName || '-' }}</TableCell>
            <TableCell>
              <Badge :variant="item.status ? 'default' : 'secondary'">
                {{ item.status ? '启用' : '停用' }}
              </Badge>
            </TableCell>
            <TableCell class="text-right">
              <Button as-child variant="ghost" size="sm">
                <router-link :to="`/products/${item.id}/edit`">编辑</router-link>
              </Button>
              <Button variant="ghost" size="sm" class="text-destructive hover:text-destructive" @click="handleDelete(item)">
                删除
              </Button>
            </TableCell>
          </TableRow>
          <TableRow v-if="!table.state.loading && table.state.list.length === 0">
            <TableCell colspan="7" class="h-24 text-center text-muted-foreground">暂无数据</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <!-- 分页 -->
    <div class="flex items-center justify-between text-sm">
      <span class="text-muted-foreground">共 {{ table.state.total }} 条</span>
      <div class="flex items-center gap-1">
        <Button v-for="p in table.state.totalPages" :key="p" @click="table.handlePageChange(p)"
          :variant="p === table.state.page ? 'default' : 'outline'" size="sm" class="h-8 w-8 p-0">
          {{ p }}
        </Button>
      </div>
    </div>

    <!-- 删除确认对话框 -->
    <AlertDialog :open="deleteDialogOpen" @update:open="deleteDialogOpen = $event">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>确认删除</AlertDialogTitle>
          <AlertDialogDescription>确定要删除商品「{{ deletingItem?.name }}」吗？此操作不可撤销。</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel @click="deleteDialogOpen = false">取消</AlertDialogCancel>
          <AlertDialogAction @click="confirmDelete" class="bg-destructive text-destructive-foreground hover:bg-destructive/90">删除</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTable } from '@/composables'
import { productApi } from '@/api'
import { toast } from 'vue-sonner'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Plus, Download } from 'lucide-vue-next'
import { exportToFile, exportColumns } from '@/composables/useExport'

const keyword = ref('')
const table = useTable({ fetchData: productApi.list })

// 删除确认
const deleteDialogOpen = ref(false)
const deletingItem = ref<any>(null)

function handleSearch() {
  table.handleSearch({ keyword: keyword.value })
}

function resetSearch() {
  keyword.value = ''
  table.resetSearch()
}

function handleDelete(item: any) {
  deletingItem.value = item
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  if (!deletingItem.value) return
  try {
    await productApi.delete(deletingItem.value.id)
    toast.success('删除成功')
    table.load()
  } catch (e) {
    toast.error('删除失败')
  } finally {
    deleteDialogOpen.value = false
    deletingItem.value = null
  }
}

function handleExport() {
  exportToFile({
    filename: '商品列表',
    columns: exportColumns.product,
    data: table.state.list,
  })
  toast.success('导出成功')
}

onMounted(() => table.load())
</script>
