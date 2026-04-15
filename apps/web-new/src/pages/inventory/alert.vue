<script setup lang="ts">
import { Download } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { useTable } from '@/composables/useTable'
import { inventoryApi } from '@/services/api'

const table = useTable({ fetchData: inventoryApi.alerts })

function handleExport() {
  toast.success('导出成功')
}

onMounted(() => table.load())
</script>

<template>
  <BasicPage
    title="库存预警"
    description="查看库存预警信息"
    sticky
  >
    <template #actions>
      <Button variant="outline" size="sm" @click="handleExport">
        <Download class="mr-2 h-4 w-4" />
        导出
      </Button>
    </template>

    <div class="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>商品编码</TableHead>
            <TableHead>商品名称</TableHead>
            <TableHead>仓库</TableHead>
            <TableHead class="text-right">当前库存</TableHead>
            <TableHead class="text-right">最低库存</TableHead>
            <TableHead>预警类型</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-mono">{{ item.product?.code }}</TableCell>
            <TableCell class="font-medium">{{ item.product?.name }}</TableCell>
            <TableCell>{{ item.warehouse?.name || '-' }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.quantity }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.product?.minStock || 0 }}</TableCell>
            <TableCell>
              <Badge variant="destructive">库存不足</Badge>
            </TableCell>
          </TableRow>
          <TableRow v-if="!table.state.loading && table.state.list.length === 0">
            <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
              暂无预警
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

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
  </BasicPage>
</template>
