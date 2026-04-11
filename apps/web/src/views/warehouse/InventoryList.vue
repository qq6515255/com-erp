<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Input v-model="keyword" placeholder="搜索商品编码/名称" class="w-64" @keyup.enter="handleSearch" />
        <Button @click="handleSearch" size="sm">搜索</Button>
      </div>
      <Button variant="outline" size="sm" @click="handleExport"><Download class="mr-2 h-4 w-4" />导出</Button>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card v-for="s in summary" :key="s.label">
        <CardHeader class="pb-2"><CardTitle class="text-sm font-medium text-muted-foreground">{{ s.label }}</CardTitle></CardHeader>
        <CardContent><div class="text-2xl font-bold">{{ s.value }}</div></CardContent>
      </Card>
    </div>
    <div class="rounded-lg border">
      <Table>
        <TableHeader><TableRow><TableHead>商品</TableHead><TableHead>仓库</TableHead><TableHead class="text-right">库存数量</TableHead><TableHead class="text-right">库存金额</TableHead><TableHead class="text-right">预警线</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-medium">{{ item.product?.name || '-' }}</TableCell>
            <TableCell>{{ item.warehouse?.name || '-' }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.quantity }}</TableCell>
            <TableCell class="text-right font-mono">{{ formatCurrency(item.totalCost) }}</TableCell>
            <TableCell class="text-right"><Badge v-if="item.isAlert" variant="destructive">低于预警</Badge><span v-else class="text-muted-foreground">{{ item.minStock || '-' }}</span></TableCell>
          </TableRow>
          <TableRow v-if="!table.state.loading && table.state.list.length === 0"><TableCell colspan="5" class="h-24 text-center text-muted-foreground">暂无数据</TableCell></TableRow>
        </TableBody>
      </Table>
    </div>
    <div class="flex items-center justify-between text-sm">
      <span class="text-muted-foreground">共 {{ table.state.total }} 条</span>
      <div class="flex items-center gap-1">
        <Button v-for="p in Math.min(table.state.totalPages, 10)" :key="p" @click="table.handlePageChange(p)" :variant="p === table.state.page ? 'default' : 'outline'" size="sm" class="h-8 w-8 p-0">{{ p }}</Button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTable } from '@/composables'
import { inventoryApi } from '@/api'
import { formatCurrency } from '@dream-crm/shared'
import { toast } from 'vue-sonner'
import { Download } from 'lucide-vue-next'
import { exportToFile, exportColumns } from '@/composables/useExport'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const keyword = ref('')
const table = useTable({ fetchData: inventoryApi.list })
const summaryData = ref<any>({})
const summary = computed(() => [
  { label: '商品种类', value: summaryData.value.totalProducts || 0 },
  { label: '库存总量', value: summaryData.value.totalQuantity || 0 },
  { label: '库存总值', value: formatCurrency(summaryData.value.totalCost || 0) },
])
function handleSearch() { table.handleSearch({ keyword: keyword.value }) }
function handleExport() {
  exportToFile({ filename: '库存列表', columns: exportColumns.inventory, data: table.state.list })
  toast.success('导出成功')
}
onMounted(async () => {
  table.load()
  try { summaryData.value = await inventoryApi.summary() } catch {}
})
</script>
