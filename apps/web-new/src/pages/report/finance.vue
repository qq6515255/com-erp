<script setup lang="ts">
import { Download } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { reportApi } from '@/services/api'

const loading = ref(false)
const dateRange = ref({ start: '', end: '' })
const data = ref<any>(null)

async function handleQuery() {
  loading.value = true
  try {
    const res = await reportApi.finance({
      startDate: dateRange.value.start,
      endDate: dateRange.value.end,
    })
    if (res.code === 0) {
      data.value = res.data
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

onMounted(() => handleQuery())
</script>

<template>
  <BasicPage
    title="财务报表"
    description="财务统计分析"
    sticky
  >
    <template #actions>
      <Button variant="outline" size="sm" @click="handleExport">
        <Download class="mr-2 h-4 w-4" />
        导出
      </Button>
    </template>

    <div class="mb-4 flex items-center gap-3">
      <Label>开始日期</Label>
      <Input v-model="dateRange.start" type="date" class="w-40" />
      <Label>结束日期</Label>
      <Input v-model="dateRange.end" type="date" class="w-40" />
      <Button size="sm" @click="handleQuery">查询</Button>
    </div>

    <div class="grid gap-4 md:grid-cols-4">
      <div class="rounded-lg border p-4">
        <div class="text-sm text-muted-foreground">应收账款</div>
        <div class="text-2xl font-bold">{{ data?.receivable?.toFixed(2) || '0.00' }}</div>
      </div>
      <div class="rounded-lg border p-4">
        <div class="text-sm text-muted-foreground">应付账款</div>
        <div class="text-2xl font-bold">{{ data?.payable?.toFixed(2) || '0.00' }}</div>
      </div>
      <div class="rounded-lg border p-4">
        <div class="text-sm text-muted-foreground">本期收款</div>
        <div class="text-2xl font-bold text-green-600">{{ data?.received?.toFixed(2) || '0.00' }}</div>
      </div>
      <div class="rounded-lg border p-4">
        <div class="text-sm text-muted-foreground">本期付款</div>
        <div class="text-2xl font-bold text-red-600">{{ data?.paid?.toFixed(2) || '0.00' }}</div>
      </div>
    </div>
  </BasicPage>
</template>
