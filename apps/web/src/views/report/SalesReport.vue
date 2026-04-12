<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">销售报表</h2>
      <Button variant="outline" size="sm" @click="handleExport"><Download class="mr-2 h-4 w-4" />导出</Button>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card><CardHeader class="pb-2"><CardTitle class="text-sm font-medium text-muted-foreground">销售总额</CardTitle></CardHeader><CardContent><div class="text-2xl font-bold">{{ formatCurrency(summary.totalAmount || 0) }}</div></CardContent></Card>
      <Card><CardHeader class="pb-2"><CardTitle class="text-sm font-medium text-muted-foreground">订单数</CardTitle></CardHeader><CardContent><div class="text-2xl font-bold">{{ summary.totalOrders || 0 }}</div></CardContent></Card>
      <Card><CardHeader class="pb-2"><CardTitle class="text-sm font-medium text-muted-foreground">客户数</CardTitle></CardHeader><CardContent><div class="text-2xl font-bold">{{ summary.totalCustomers || 0 }}</div></CardContent></Card>
    </div>
    <div class="rounded-lg border">
      <Table>
        <TableHeader><TableRow><TableHead>商品</TableHead><TableHead class="text-right">销售数量</TableHead><TableHead class="text-right">销售金额</TableHead><TableHead class="text-right">成本</TableHead><TableHead class="text-right">利润</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableRow v-for="item in reportData" :key="item.productId">
            <TableCell class="font-medium">{{ item.productName }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.quantity }}</TableCell>
            <TableCell class="text-right font-mono">{{ formatCurrency(item.amount) }}</TableCell>
            <TableCell class="text-right font-mono">{{ formatCurrency(item.cost) }}</TableCell>
            <TableCell class="text-right font-mono" :class="item.profit >= 0 ? 'text-success' : 'text-destructive'">{{ formatCurrency(item.profit) }}</TableCell>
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-vue-next'
import { exportToFile, exportColumns } from '@/composables/useExport'
import { toast } from 'vue-sonner'
const reportData = ref<any[]>([])
const summary = ref<any>({})
function handleExport() {
  exportToFile({ filename: '销售报表', columns: exportColumns.salesReport, data: reportData.value })
  toast.success('导出成功')
}
onMounted(async () => { try { const data = await reportApi.sales({}); reportData.value = Array.isArray(data) ? data : data?.list || []; summary.value = data?.summary || {} } catch {} })
</script>
