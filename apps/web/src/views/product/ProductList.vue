<template>
  <div class="space-y-4">
    <!-- 搜索栏 -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-1 items-center gap-2">
        <Input v-model="keyword" placeholder="搜索商品编码/名称/拼音/条码" class="w-full sm:w-72"
          @keyup.enter="handleSearch" />
        <Button @click="handleSearch" size="sm" class="shrink-0">搜索</Button>
        <Button @click="resetSearch" variant="outline" size="sm" class="hidden sm:inline-flex">重置</Button>
        <!-- 高级筛选 -->
        <AdvancedFilter
          :fields="filterFields"
          storage-key="product-list-filter"
          @apply="handleAdvancedFilter"
          @clear="handleClearFilter"
        />
      </div>
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="importDialogOpen = true" class="flex-1 sm:flex-none">
          <Upload class="mr-2 h-4 w-4" />导入
        </Button>
        <Button variant="outline" size="sm" @click="handleExport" class="flex-1 sm:flex-none">
          <Download class="mr-2 h-4 w-4" />导出
        </Button>
        <Button as-child class="flex-1 sm:flex-none">
          <router-link to="/products/create">
            <Plus class="mr-2 h-4 w-4" />
            新建商品
          </router-link>
        </Button>
      </div>
    </div>

    <!-- 表格 -->
    <MobileTable :pull-refresh="true" :on-refresh="table.load" min-width="700px">
      <div class="rounded-lg border">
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
              <TableCell class="text-muted-foreground hidden md:table-cell">{{ item.spec || '-' }}</TableCell>
              <TableCell class="hidden sm:table-cell">{{ item.category?.name || '-' }}</TableCell>
              <TableCell class="hidden sm:table-cell">{{ item.defaultUnit?.shortName || '-' }}</TableCell>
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
    </MobileTable>

    <!-- 分页 -->
    <DataPagination :total="table.state.total" :page="table.state.page"
      :total-pages="table.state.totalPages" @page-change="table.handlePageChange" />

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

    <!-- 导入对话框 -->
    <ImportDialog
      :open="importDialogOpen"
      @update:open="importDialogOpen = $event"
      :on-import="handleImport"
      @success="table.load()"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTable, type FilterFieldConfig, type FilterGroup } from '@/composables'
import { productApi } from '@/api'
import { toast } from 'vue-sonner'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Plus, Download, Upload } from 'lucide-vue-next'
import { exportToFile, exportColumns } from '@/composables/useExport'
import DataPagination from '@/components/common/DataPagination.vue'
import MobileTable from '@/components/common/MobileTable.vue'
import ImportDialog from '@/components/import/ImportDialog.vue'
import AdvancedFilter from '@/components/filter/AdvancedFilter.vue'

const keyword = ref('')
const table = useTable({ fetchData: productApi.list })

// 商品筛选字段配置
const filterFields: FilterFieldConfig[] = [
  { field: 'code', label: '商品编码', type: 'string' },
  { field: 'name', label: '商品名称', type: 'string' },
  { field: 'spec', label: '规格', type: 'string' },
  { field: 'status', label: '状态', type: 'select', options: [
    { value: '1', label: '启用' },
    { value: '0', label: '停用' },
  ]},
  { field: 'categoryId', label: '分类', type: 'string' },
]

// 当前筛选组
const currentFilterGroup = ref<FilterGroup | null>(null)

// 删除确认
const deleteDialogOpen = ref(false)
const deletingItem = ref<any>(null)

// 导入对话框
const importDialogOpen = ref(false)

function handleSearch() {
  table.handleSearch({ keyword: keyword.value })
}

function resetSearch() {
  keyword.value = ''
  currentFilterGroup.value = null
  table.resetSearch()
}

// 高级筛选处理
function handleAdvancedFilter(group: FilterGroup) {
  currentFilterGroup.value = group
  // 将筛选条件转换为查询参数
  const filterParams: Record<string, any> = {}
  group.conditions.forEach((condition) => {
    if (condition.value !== '' || condition.operator === 'isNull' || condition.operator === 'isNotNull') {
      filterParams[condition.field] = {
        operator: condition.operator,
        value: condition.value,
      }
    }
  })
  table.handleSearch({ keyword: keyword.value, filter: filterParams, filterLogic: group.logic })
}

function handleClearFilter() {
  currentFilterGroup.value = null
  table.handleSearch({ keyword: keyword.value })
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

async function handleImport(items: any[], skipDuplicate: boolean) {
  return await productApi.import(items, skipDuplicate)
}

onMounted(() => table.load())
</script>
