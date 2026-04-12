<template>
  <div class="space-y-4">
    <h2 class="text-lg font-semibold">对账管理</h2>
    <div class="rounded-lg border">
      <Table>
        <TableHeader><TableRow><TableHead>往来单位</TableHead><TableHead>类型</TableHead><TableHead class="text-right">应收金额</TableHead><TableHead class="text-right">已收金额</TableHead><TableHead class="text-right">未收金额</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableRow v-for="item in list" :key="item.id">
            <TableCell class="font-medium">{{ item.name }}</TableCell>
            <TableCell><Badge variant="outline">{{ item.type }}</Badge></TableCell>
            <TableCell class="text-right font-mono">{{ formatCurrency(item.receivable) }}</TableCell>
            <TableCell class="text-right font-mono">{{ formatCurrency(item.received) }}</TableCell>
            <TableCell class="text-right font-mono text-destructive">{{ formatCurrency(item.receivable - item.received) }}</TableCell>
          </TableRow>
          <TableRow v-if="list.length === 0"><TableCell colspan="5" class="h-24 text-center text-muted-foreground">暂无数据</TableCell></TableRow>
        </TableBody>
      </Table>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { reconciliationApi } from '@/api'
import { formatCurrency } from '@dream-crm/shared'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
const list = ref<any[]>([])
onMounted(async () => { try { const data = await reconciliationApi.customerSummary({}); list.value = Array.isArray(data) ? data : data?.list || [] } catch {} })
</script>
