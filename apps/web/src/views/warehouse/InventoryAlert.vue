<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold flex items-center gap-2"><AlertTriangle class="h-5 w-5 text-warning" />库存预警</h2>
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="handleExport"><Download class="mr-2 h-4 w-4" />导出</Button>
        <Button @click="handleCheck" :disabled="checking"><Loader2 v-if="checking" class="mr-2 h-4 w-4 animate-spin" />检查预警</Button>
      </div>
    </div>
    <div class="rounded-lg border">
      <Table>
        <TableHeader><TableRow><TableHead>商品</TableHead><TableHead>仓库</TableHead><TableHead class="text-right">当前库存</TableHead><TableHead class="text-right">预警线</TableHead><TableHead class="text-right">缺口</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableRow v-for="item in alerts" :key="item.id" class="bg-destructive/5">
            <TableCell class="font-medium">{{ item.product?.name || '-' }}</TableCell>
            <TableCell>{{ item.warehouse?.name || '-' }}</TableCell>
            <TableCell class="text-right font-mono text-destructive">{{ item.quantity }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.minStock }}</TableCell>
            <TableCell class="text-right font-mono text-destructive">{{ item.minStock - item.quantity }}</TableCell>
          </TableRow>
          <TableRow v-if="alerts.length === 0"><TableCell colspan="5" class="h-24 text-center text-muted-foreground">暂无预警</TableCell></TableRow>
        </TableBody>
      </Table>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { inventoryApi } from '@/api'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertTriangle, Loader2, Download } from 'lucide-vue-next'
import { exportToFile, exportColumns } from '@/composables/useExport'

const alerts = ref<any[]>([])
const checking = ref(false)
async function loadAlerts() { try { const res = await inventoryApi.alerts(); alerts.value = res?.list || (Array.isArray(res) ? res : []) } catch {} }
async function handleCheck() { checking.value = true; try { await inventoryApi.checkAlerts(); toast.success('预警检查完成'); loadAlerts() } catch { toast.error('检查失败') } finally { checking.value = false } }
function handleExport() {
  exportToFile({ filename: '库存预警', columns: exportColumns.inventory, data: alerts.value })
  toast.success('导出成功')
}
onMounted(() => loadAlerts())
</script>
