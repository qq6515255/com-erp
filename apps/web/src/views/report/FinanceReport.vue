<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">财务报表</h2>
      <Button variant="outline" size="sm" @click="handleExport"><Download class="mr-2 h-4 w-4" />导出</Button>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card><CardHeader class="pb-2"><CardTitle class="text-sm font-medium text-muted-foreground">应收总额</CardTitle></CardHeader><CardContent><div class="text-2xl font-bold">{{ formatCurrency(data.receivable || 0) }}</div></CardContent></Card>
      <Card><CardHeader class="pb-2"><CardTitle class="text-sm font-medium text-muted-foreground">已收金额</CardTitle></CardHeader><CardContent><div class="text-2xl font-bold">{{ formatCurrency(data.received || 0) }}</div></CardContent></Card>
      <Card><CardHeader class="pb-2"><CardTitle class="text-sm font-medium text-muted-foreground">应付总额</CardTitle></CardHeader><CardContent><div class="text-2xl font-bold">{{ formatCurrency(data.payable || 0) }}</div></CardContent></Card>
      <Card><CardHeader class="pb-2"><CardTitle class="text-sm font-medium text-muted-foreground">已付金额</CardTitle></CardHeader><CardContent><div class="text-2xl font-bold">{{ formatCurrency(data.paid || 0) }}</div></CardContent></Card>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { reportApi } from '@/api'
import { formatCurrency } from '@dream-crm/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-vue-next'
import { exportToFile } from '@/composables/useExport'
import { toast } from 'vue-sonner'
const data = ref<any>({})
function handleExport() {
  const exportData = [
    { label: '应收总额', value: data.value.receivable || 0 },
    { label: '已收金额', value: data.value.received || 0 },
    { label: '应付总额', value: data.value.payable || 0 },
    { label: '已付金额', value: data.value.paid || 0 },
  ]
  exportToFile({
    filename: '财务报表',
    columns: [{ key: 'label', header: '项目' }, { key: 'value', header: '金额' }],
    data: exportData,
  })
  toast.success('导出成功')
}
onMounted(async () => { try { data.value = await reportApi.finance({}) } catch {} })
</script>
