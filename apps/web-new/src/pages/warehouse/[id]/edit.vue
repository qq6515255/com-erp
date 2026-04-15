<script setup lang="ts">
import { ArrowLeft, Loader2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { warehouseApi } from '@/services/api'

const route = useRoute()
const router = useRouter()
const isEdit = computed(() => {
  const id = (route.params as any).id
  return !!id && id !== 'create'
})
const submitting = ref(false)

const form = reactive({
  code: '',
  name: '',
  address: '',
  manager: '',
  phone: '',
  notes: '',
})

async function loadWarehouse(id: number) {
  try {
    const res = await warehouseApi.detail(id)
    if (res.code === 0 && res.data) {
      Object.assign(form, {
        code: res.data.code,
        name: res.data.name,
        address: res.data.address || '',
        manager: res.data.manager || '',
        phone: res.data.phone || '',
        notes: res.data.notes || '',
      })
    }
  } catch {
    toast.error('加载仓库失败')
  }
}

async function handleSubmit() {
  if (!form.code || !form.name) {
    toast.error('请填写仓库编码和名称')
    return
  }
  submitting.value = true
  try {
    if (isEdit.value) {
      await warehouseApi.update(Number((route.params as any).id), form)
    } else {
      await warehouseApi.create(form)
    }
    toast.success(isEdit.value ? '更新成功' : '创建成功')
    router.push('/warehouse/list')
  } catch {
    toast.error('保存失败')
  } finally {
    submitting.value = false
  }
}

function goBack() {
  router.push('/warehouse/list')
}

onMounted(() => {
  if (isEdit.value) {
    loadWarehouse(Number((route.params as any).id))
  }
})
</script>

<template>
  <BasicPage
    :title="isEdit ? '编辑仓库' : '新建仓库'"
    description="填写仓库基本信息"
    sticky
  >
    <template #actions>
      <Button variant="outline" size="sm" @click="goBack">
        <ArrowLeft class="mr-2 h-4 w-4" />
        返回
      </Button>
    </template>

    <div class="max-w-3xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>基本信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form @submit.prevent="handleSubmit" class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label>仓库编码 <span class="text-destructive">*</span></Label>
                <Input v-model="form.code" required :disabled="isEdit" />
              </div>
              <div class="space-y-2">
                <Label>仓库名称 <span class="text-destructive">*</span></Label>
                <Input v-model="form.name" required />
              </div>
            </div>

            <div class="space-y-2">
              <Label>地址</Label>
              <Input v-model="form.address" />
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label>负责人</Label>
                <Input v-model="form.manager" />
              </div>
              <div class="space-y-2">
                <Label>电话</Label>
                <Input v-model="form.phone" />
              </div>
            </div>

            <div class="space-y-2">
              <Label>备注</Label>
              <Textarea v-model="form.notes" rows="3" />
            </div>

            <div class="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" @click="goBack">取消</Button>
              <Button type="submit" :disabled="submitting">
                <Loader2 v-if="submitting" class="mr-2 h-4 w-4 animate-spin" />
                {{ submitting ? '提交中...' : '保存' }}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  </BasicPage>
</template>
