<template>
  <div class="space-y-4">
    <h2 class="text-lg font-semibold">操作日志</h2>
    <div class="rounded-lg border">
      <Table>
        <TableHeader><TableRow><TableHead>时间</TableHead><TableHead>用户</TableHead><TableHead>操作</TableHead><TableHead>模块</TableHead><TableHead>IP</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="text-muted-foreground">{{ formatDate(item.createdAt) }}</TableCell>
            <TableCell>{{ item.user?.username || '-' }}</TableCell>
            <TableCell>{{ item.action }}</TableCell>
            <TableCell><Badge variant="outline">{{ item.module }}</Badge></TableCell>
            <TableCell class="font-mono text-xs">{{ item.ip || '-' }}</TableCell>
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
import { onMounted } from 'vue'
import { useTable } from '@/composables'
import { auditLogApi } from '@/api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const table = useTable({ fetchData: auditLogApi.list })
function formatDate(d: string) { return d ? new Date(d).toLocaleString('zh-CN') : '-' }
onMounted(() => table.load())
</script>
