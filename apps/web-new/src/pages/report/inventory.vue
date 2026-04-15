<script setup lang="ts">
import { Download } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'

import { reportApi } from '@/services/api'

const loading = ref(false)
const data = ref<any>(null)

async function handleQuery() {
  loading.value = true
  try {
    const res = await reportApi.inventory()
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
    title="库存报表"
    description="库存统计分析"
    sticky
  >
    <template #actions>
      <Button variant="outline" size="sm" @click="handleExport">
        <Download class="mr-2 h-4 w-4" />
        导出
      </Button>
    </template>

    <div class="grid gap-4 md:grid-cols-4">
      <div class="rounded-lg border p-4">
        <div class="text-sm text-muted-foreground">库存总值</div>
        <div class="text-2xl font-bold">{{ data?.totalValue?.toFixed(2) || '0.00' }}</div>
      </div>
      <div class="rounded-lg border p-4">
        <div class="text-sm text-muted-foreground">商品种类</div>
        <div class="text-2xl font-bold">{{ data?.productCount || 0 }}</div>
      </div>
      <div class="rounded-lg border p-4">
        <div class="text-sm text-muted-foreground">库存预警</div>
        <div class="text-2xl font-bold text-destructive">{{ data?.alertCount || 0 }}</div>
      </div>
      <div class="rounded-lg border p-4">
        <div class="text-sm text-muted-foreground">仓库数量</div>
        <div class="text-2xl font-bold">{{ data?.warehouseCount || 0 }}</div>
      </div>
    </div>
  </BasicPage>
</template>
