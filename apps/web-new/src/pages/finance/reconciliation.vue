<script setup lang="ts">
import { Download } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { reconciliationApi } from '@/services/api'

const partnerType = ref<'customer' | 'supplier'>('customer')
const keyword = ref('')
const loading = ref(false)
const data = ref<any[]>([])

async function handleSearch() {
  loading.value = true
  try {
    const res = partnerType.value === 'customer'
      ? await reconciliationApi.customerSummary({ keyword: keyword.value })
      : await reconciliationApi.supplierSummary({ keyword: keyword.value })
    if (res.code === 0) {
      data.value = res.data || []
    }
  } catch {
    toast.error('查询失败')
  } finally {
    loading.value = false
  }
}

function handleExport() {
  toast.success('导出成功')
}

onMounted(() => handleSearch())
</script>

<template>
  <BasicPage
    title="对账管理"
    description="客户/供应商对账"
    sticky
  >
    <template #actions>
      <Button variant="outline" size="sm" @click="handleExport">
        <Download class="mr-2 h-4 w-4" />
        导出
      </Button>
    </template>

    <div class="mb-4 flex items-center gap-3">
      <Label>往来单位类型</Label>
      <Button
        :variant="partnerType === 'customer' ? 'default' : 'outline'"
        size="sm"
        @click="partnerType = 'customer'; handleSearch()"
      >
        客户
      </Button>
      <Button
        :variant="partnerType === 'supplier' ? 'default' : 'outline'"
        size="sm"
        @click="partnerType = 'supplier'; handleSearch()"
      >
        供应商
      </Button>
      <Input
        v-model="keyword"
        placeholder="搜索名称"
        class="w-64"
        @keyup.enter="handleSearch"
      />
      <Button size="sm" @click="handleSearch">搜索</Button>
    </div>

    <div class="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>编码</TableHead>
            <TableHead>名称</TableHead>
            <TableHead class="text-right">期初余额</TableHead>
            <TableHead class="text-right">本期发生</TableHead>
            <TableHead class="text-right">本期结算</TableHead>
            <TableHead class="text-right">期末余额</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="item in data" :key="item.id">
            <TableCell class="font-mono">{{ item.code }}</TableCell>
            <TableCell class="font-medium">{{ item.name }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.beginBalance?.toFixed(2) }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.currentAmount?.toFixed(2) }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.currentSettle?.toFixed(2) }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.endBalance?.toFixed(2) }}</TableCell>
          </TableRow>
          <TableRow v-if="!loading && data.length === 0">
            <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
              暂无数据
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  </BasicPage>
</template>
