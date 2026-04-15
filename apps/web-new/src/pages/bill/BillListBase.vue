<script setup lang="ts">
import { Plus, FileText } from 'lucide-vue-next'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { useTable } from '@/composables/useTable'
import { billApi } from '@/services/api'

const props = defineProps<{
  billType: string
  title: string
  description: string
}>()

const keyword = ref('')
const table = useTable({
  fetchData: (params) => billApi.list({ ...params, billType: props.billType })
})

// 单据状态映射
const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  draft: { label: '草稿', variant: 'secondary' },
  submitted: { label: '已提交', variant: 'outline' },
  approved: { label: '已审核', variant: 'default' },
  cancelled: { label: '已作废', variant: 'destructive' },
}

function handleSearch() {
  table.handleSearch({ keyword: keyword.value })
}

onMounted(() => table.load())
</script>

<template>
  <BasicPage
    :title="title"
    :description="description"
    sticky
  >
    <template #actions>
      <Button size="sm" as-child>
        <router-link :to="`/bill/${billType}/create`">
          <Plus class="mr-2 h-4 w-4" />
          新建单据
        </router-link>
      </Button>
    </template>

    <div class="mb-4 flex items-center gap-3">
      <Input
        v-model="keyword"
        placeholder="搜索单据编号/商品/客户"
        class="w-64"
        @keyup.enter="handleSearch"
      />
      <Button size="sm" @click="handleSearch">搜索</Button>
    </div>

    <div class="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>单据编号</TableHead>
            <TableHead>日期</TableHead>
            <TableHead>往来单位</TableHead>
            <TableHead class="text-right">金额</TableHead>
            <TableHead>状态</TableHead>
            <TableHead>制单人</TableHead>
            <TableHead class="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-mono">{{ item.billNo }}</TableCell>
            <TableCell>{{ item.billDate }}</TableCell>
            <TableCell>{{ item.partner?.name || '-' }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.totalAmount?.toFixed(2) }}</TableCell>
            <TableCell>
              <Badge :variant="statusMap[item.status]?.variant || 'secondary'">
                {{ statusMap[item.status]?.label || item.status }}
              </Badge>
            </TableCell>
            <TableCell>{{ item.creator?.realName || item.creator?.username || '-' }}</TableCell>
            <TableCell class="text-right">
              <Button variant="ghost" size="sm" as-child>
                <router-link :to="`/bill/${billType}/${item.id}/edit`">编辑</router-link>
              </Button>
              <Button variant="ghost" size="sm" as-child>
                <router-link :to="`/bill/${billType}/${item.id}`">
                  <FileText class="mr-1 h-3 w-3" />
                  查看
                </router-link>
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
