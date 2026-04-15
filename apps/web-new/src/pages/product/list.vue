<script setup lang="ts">
import { Plus, Download, Upload } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import { useTable } from '@/composables/useTable'
import { productApi } from '@/services/api'

// 表格数据
const keyword = ref('')
const table = useTable({ fetchData: productApi.list })

// 删除确认
const deleteDialogOpen = ref(false)
const deletingItem = ref<any>(null)

// 搜索
function handleSearch() {
  table.handleSearch({ keyword: keyword.value })
}

function resetSearch() {
  keyword.value = ''
  table.resetSearch()
}

// 删除
function handleDelete(item: any) {
  deletingItem.value = item
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  if (!deletingItem.value) return
  try {
    await productApi.delete(deletingItem.value.id)
    toast.success('删除成功')
    table.refresh()
  } catch {
    toast.error('删除失败')
  } finally {
    deleteDialogOpen.value = false
    deletingItem.value = null
  }
}

// 导出
function handleExport() {
  toast.success('导出成功')
}

// 加载数据
onMounted(() => table.load())
</script>

<template>
  <BasicPage
    title="商品管理"
    description="管理商品信息，包括商品编码、名称、规格、分类等"
    sticky
  >
    <template #actions>
      <Button variant="outline" size="sm">
        <Upload class="mr-2 h-4 w-4" />
        导入
      </Button>
      <Button variant="outline" size="sm" @click="handleExport">
        <Download class="mr-2 h-4 w-4" />
        导出
      </Button>
      <Button size="sm" as-child>
        <router-link to="/product/create">
          <Plus class="mr-2 h-4 w-4" />
          新建商品
        </router-link>
      </Button>
    </template>

    <!-- 搜索栏 -->
    <div class="mb-4 flex items-center gap-3">
      <Input
        v-model="keyword"
        placeholder="搜索商品编码/名称/拼音/条码"
        class="w-64"
        @keyup.enter="handleSearch"
      />
      <Button size="sm" @click="handleSearch">搜索</Button>
      <Button variant="outline" size="sm" @click="resetSearch">重置</Button>
    </div>

    <!-- 表格 -->
    <div class="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>编码</TableHead>
            <TableHead>名称</TableHead>
            <TableHead class="hidden md:table-cell">规格</TableHead>
            <TableHead class="hidden sm:table-cell">分类</TableHead>
            <TableHead class="hidden sm:table-cell">单位</TableHead>
            <TableHead>状态</TableHead>
            <TableHead class="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-mono">{{ item.code }}</TableCell>
            <TableCell class="font-medium">{{ item.name }}</TableCell>
            <TableCell class="hidden md:table-cell text-muted-foreground">
              {{ item.spec || '-' }}
            </TableCell>
            <TableCell class="hidden sm:table-cell">
              {{ item.category?.name || '-' }}
            </TableCell>
            <TableCell class="hidden sm:table-cell">
              {{ item.defaultUnit?.shortName || '-' }}
            </TableCell>
            <TableCell>
              <Badge :variant="item.status ? 'default' : 'secondary'">
                {{ item.status ? '启用' : '停用' }}
              </Badge>
            </TableCell>
            <TableCell class="text-right">
              <Button variant="ghost" size="sm" as-child>
                <router-link :to="`/product/${item.id}/edit`">编辑</router-link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                class="text-destructive hover:text-destructive"
                @click="handleDelete(item)"
              >
                删除
              </Button>
            </TableCell>
          </TableRow>
          <TableRow v-if="!table.state.loading && table.state.list.length === 0">
            <TableCell colspan="7" class="h-24 text-center text-muted-foreground">
              暂无数据
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <!-- 分页 -->
    <div class="mt-4 flex items-center justify-between">
      <div class="text-sm text-muted-foreground">
        共 {{ table.state.total }} 条记录
      </div>
      <div class="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          :disabled="table.state.page <= 1"
          @click="table.handlePageChange(table.state.page - 1)"
        >
          上一页
        </Button>
        <span class="text-sm">
          {{ table.state.page }} / {{ table.state.totalPages || 1 }}
        </span>
        <Button
          variant="outline"
          size="sm"
          :disabled="table.state.page >= table.state.totalPages"
          @click="table.handlePageChange(table.state.page + 1)"
        >
          下一页
        </Button>
      </div>
    </div>

    <!-- 删除确认对话框 -->
    <AlertDialog :open="deleteDialogOpen" @update:open="deleteDialogOpen = $event">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>确认删除</AlertDialogTitle>
          <AlertDialogDescription>
            确定要删除商品「{{ deletingItem?.name }}」吗？此操作不可撤销。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>取消</AlertDialogCancel>
          <AlertDialogAction
            class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            @click="confirmDelete"
          >
            删除
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </BasicPage>
</template>
