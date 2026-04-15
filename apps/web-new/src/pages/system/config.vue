<script setup lang="ts">
import { toast } from 'vue-sonner'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { systemApi } from '@/services/api'

const loading = ref(false)
const config = ref<any>({})

async function loadConfig() {
  loading.value = true
  try {
    const res = await systemApi.getConfig()
    if (res.code === 0) {
      config.value = res.data || {}
    }
  } catch {
    toast.error('加载配置失败')
  } finally {
    loading.value = false
  }
}

async function handleSave() {
  try {
    await systemApi.upsertConfig('system', config.value)
    toast.success('保存成功')
  } catch {
    toast.error('保存失败')
  }
}

onMounted(() => loadConfig())
</script>

<template>
  <BasicPage
    title="系统配置"
    description="管理系统基础配置"
    sticky
  >
    <template #actions>
      <Button size="sm" @click="handleSave">保存配置</Button>
    </template>

    <div class="space-y-4 rounded-lg border p-4">
      <div class="space-y-2">
        <Label>公司名称</Label>
        <Input v-model="config.companyName" placeholder="请输入公司名称" />
      </div>
      <div class="space-y-2">
        <Label>公司地址</Label>
        <Input v-model="config.companyAddress" placeholder="请输入公司地址" />
      </div>
      <div class="space-y-2">
        <Label>联系电话</Label>
        <Input v-model="config.companyPhone" placeholder="请输入联系电话" />
      </div>
    </div>
  </BasicPage>
</template>
