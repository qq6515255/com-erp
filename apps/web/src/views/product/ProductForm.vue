<template>
  <div class="max-w-3xl mx-auto space-y-6">
    <h2 class="text-lg font-semibold">{{ isEdit ? '编辑商品' : '新建商品' }}</h2>

    <Card>
      <CardContent class="pt-6">
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label for="code">商品编码 <span class="text-destructive">*</span></Label>
              <Input id="code" v-model="form.code" required :disabled="isEdit" />
            </div>
            <div class="space-y-2">
              <Label for="name">商品名称 <span class="text-destructive">*</span></Label>
              <Input id="name" v-model="form.name" required />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label for="shortName">简称</Label>
              <Input id="shortName" v-model="form.shortName" />
            </div>
            <div class="space-y-2">
              <Label for="spec">规格</Label>
              <Input id="spec" v-model="form.spec" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label for="model">型号</Label>
              <Input id="model" v-model="form.model" />
            </div>
            <div class="space-y-2">
              <Label for="barcode">条码</Label>
              <Input id="barcode" v-model="form.barcode" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label for="origin">产地</Label>
              <Input id="origin" v-model="form.origin" />
            </div>
            <div class="space-y-2">
              <Label for="minStock">最低库存</Label>
              <Input id="minStock" v-model.number="form.minStock" type="number" step="0.01" />
            </div>
          </div>

          <div class="space-y-2">
            <Label for="notes">备注</Label>
            <Textarea id="notes" v-model="form.notes" rows="3" />
          </div>

          <div class="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" as-child>
              <router-link to="/products">取消</router-link>
            </Button>
            <Button type="submit" :disabled="submitting">
              <Loader2 v-if="submitting" class="mr-2 h-4 w-4 animate-spin" />
              {{ submitting ? '提交中...' : '保存' }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { productApi } from '@/api'
import { toast } from 'vue-sonner'

import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Loader2 } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const isEdit = computed(() => !!route.params.id)
const submitting = ref(false)

const form = reactive({
  code: '',
  name: '',
  shortName: '',
  spec: '',
  model: '',
  origin: '',
  barcode: '',
  minStock: 0,
  notes: '',
})

async function loadProduct(id: number) {
  try {
    const data = await productApi.detail(id)
    Object.assign(form, {
      code: data.code,
      name: data.name,
      shortName: data.shortName || '',
      spec: data.spec || '',
      model: data.model || '',
      origin: data.origin || '',
      barcode: data.barcode || '',
      minStock: data.minStock || 0,
      notes: data.notes || '',
    })
  } catch (e) {
    toast.error('加载商品失败')
  }
}

async function handleSubmit() {
  submitting.value = true
  try {
    if (isEdit.value) {
      await productApi.update(Number(route.params.id), form)
      toast.success('更新成功')
    } else {
      await productApi.create(form)
      toast.success('创建成功')
    }
    router.push('/products')
  } catch (e) {
    toast.error('保存失败')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  if (isEdit.value) {
    loadProduct(Number(route.params.id))
  }
})
</script>
