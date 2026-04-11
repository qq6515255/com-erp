<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">库存报表</h2>
      <Button variant="outline" size="sm" @click="handleExport"><Download class="mr-2 h-4 w-4" />导出</Button>
    </div>
    <div class="rounded-lg border">
      <Table>
        <TableHeader><TableRow><TableHead>商品</TableHead><TableHead>仓库</TableHead><TableHead class="text-right">数量</TableHead><TableHead class="text-right">单位成本</TableHead><TableHead class="text-right">总价值</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableRow v-for="item in reportData" :key="item.id">
            <TableCell class="font-medium">{{ item.productName }}</TableCell>
            <TableCell>{{ item.warehouseName }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.quantity }}</TableCell>
            <TableCell class="text-right font-mono">{{ formatCurrency(item.unitCost) }}</TableCell>
            <TableCell class="text-right font-mono">{{ formatCurrency(item.totalValue) }}</TableCell>
          </TableRow>
          <TableRow v-if="reportData.length === 0"><TableCell colspan="5" class="h-24 text-center text-muted-foreground">暂无数据</TableCell></TableRow>
        </TableBody>
      </Table>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { reportApi } from '@/api'
import { formatCurrency } from '@dream-crm/shared'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-vue-next'
import { exportToFile, exportColumns } from '@/composables/useExport'
import { toast } from 'vue-sonner'
const reportData = ref<any[]>([])
function handleExport() {
  exportToFile({ filename: '库存报表', columns: exportColumns.inventoryReport, data: reportData.value })
  toast.success('导出成功')
}
onMounted(async () => { try { const data = await reportApi.inventory(); reportData.value = Array.isArray(data) ? data : data?.list || [] } catch {} })
</script>
