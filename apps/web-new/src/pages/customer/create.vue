<script setup lang="ts">
import { ArrowLeft, Loader2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { customerApi } from '@/services/api'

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
  shortName: '',
  contact: '',
  phone: '',
  address: '',
  email: '',
  taxNo: '',
  bankName: '',
  bankAccount: '',
  notes: '',
})

async function loadCustomer(id: number) {
  try {
    const res = await customerApi.detail(id)
    if (res.code === 0 && res.data) {
      Object.assign(form, {
        code: res.data.code,
        name: res.data.name,
        shortName: res.data.shortName || '',
        contact: res.data.contact || '',
        phone: res.data.phone || '',
        address: res.data.address || '',
        email: res.data.email || '',
        taxNo: res.data.taxNo || '',
        bankName: res.data.bankName || '',
        bankAccount: res.data.bankAccount || '',
        notes: res.data.notes || '',
      })
    } else {
      toast.error(res.message || '加载客户失败')
    }
  } catch {
    toast.error('加载客户失败')
  }
}

async function handleSubmit() {
  if (!form.code || !form.name) {
    toast.error('请填写客户编码和名称')
    return
  }
  submitting.value = true
  try {
    if (isEdit.value) {
      await customerApi.update(Number((route.params as any).id), form)
    } else {
      await customerApi.create(form)
    }
    toast.success(isEdit.value ? '更新成功' : '创建成功')
    router.push('/customer/list')
  } catch {
    toast.error('保存失败')
  } finally {
    submitting.value = false
  }
}

function goBack() {
  router.push('/customer/list')
}

onMounted(() => {
  if (isEdit.value) {
    loadCustomer(Number((route.params as any).id))
  }
})
</script>

<template>
  <BasicPage
    :title="isEdit ? '编辑客户' : '新建客户'"
    description="填写客户基本信息"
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
                <Label>客户编码 <span class="text-destructive">*</span></Label>
                <Input v-model="form.code" required :disabled="isEdit" />
              </div>
              <div class="space-y-2">
                <Label>客户名称 <span class="text-destructive">*</span></Label>
                <Input v-model="form.name" required />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label>简称</Label>
                <Input v-model="form.shortName" />
              </div>
              <div class="space-y-2">
                <Label>联系人</Label>
                <Input v-model="form.contact" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label>电话</Label>
                <Input v-model="form.phone" />
              </div>
              <div class="space-y-2">
                <Label>邮箱</Label>
                <Input v-model="form.email" type="email" />
              </div>
            </div>

            <div class="space-y-2">
              <Label>地址</Label>
              <Input v-model="form.address" />
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label>税号</Label>
                <Input v-model="form.taxNo" />
              </div>
              <div class="space-y-2">
                <Label>开户银行</Label>
                <Input v-model="form.bankName" />
              </div>
            </div>

            <div class="space-y-2">
              <Label>银行账号</Label>
              <Input v-model="form.bankAccount" />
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
