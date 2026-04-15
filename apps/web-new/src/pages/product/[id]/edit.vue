<script setup lang="ts">
import { ArrowLeft, Loader2, Plus, Trash2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'

import { productApi, categoryApi } from '@/services/api'

const route = useRoute()
const router = useRouter()
const isEdit = computed(() => {
  const id = (route.params as any).id
  return !!id && id !== 'create'
})
const submitting = ref(false)
const categoryOptions = ref<any[]>([])
const unitOptions = ref<any[]>([])

// 价格类型选项
const priceTypeOptions = [
  { value: 'RETAIL', label: '零售价' },
  { value: 'WHOLESALE', label: '批发价' },
  { value: 'MEMBER', label: '会员价' },
  { value: 'VIP', label: 'VIP价' },
  { value: 'CUSTOM', label: '自定义' },
]

const form = reactive({
  code: '',
  name: '',
  shortName: '',
  categoryId: undefined as number | undefined,
  spec: '',
  model: '',
  origin: '',
  barcode: '',
  defaultUnitId: undefined as number | undefined,
  purchaseUnitId: undefined as number | undefined,
  minStock: undefined as number | undefined,
  maxStock: undefined as number | undefined,
  notes: '',
  prices: [] as Array<{
    id?: number
    priceType: string
    price: number
    minQuantity: number
    isActive: boolean
  }>,
})

async function loadProduct(id: number) {
  try {
    const res = await productApi.detail(id)
    if (res.code === 0 && res.data) {
      const data = res.data
      Object.assign(form, {
        code: data.code,
        name: data.name,
        shortName: data.shortName || '',
        categoryId: data.categoryId || undefined,
        spec: data.spec || '',
        model: data.model || '',
        origin: data.origin || '',
        barcode: data.barcode || '',
        defaultUnitId: data.defaultUnitId || undefined,
        purchaseUnitId: data.purchaseUnitId || undefined,
        minStock: data.minStock || undefined,
        maxStock: data.maxStock || undefined,
        notes: data.notes || '',
        prices: (data.prices || []).map((p: any) => ({
          id: p.id,
          priceType: p.priceType,
          price: Number(p.price),
          minQuantity: p.minQuantity || 1,
          isActive: p.isActive ?? true,
        })),
      })
    }
  } catch {
    toast.error('加载商品失败')
  }
}

async function handleSubmit() {
  if (!form.code || !form.name) {
    toast.error('请填写商品编码和名称')
    return
  }
  submitting.value = true
  try {
    if (isEdit.value) {
      await productApi.update(Number((route.params as any).id), form)
    } else {
      await productApi.create(form)
    }
    toast.success(isEdit.value ? '更新成功' : '创建成功')
    router.push('/product/list')
  } catch {
    toast.error('保存失败')
  } finally {
    submitting.value = false
  }
}

function addPriceRow() {
  form.prices.push({
    priceType: 'RETAIL',
    price: 0,
    minQuantity: 1,
    isActive: true,
  })
}

function removePriceRow(idx: number) {
  form.prices.splice(idx, 1)
}

function goBack() {
  router.push('/product/list')
}

onMounted(async () => {
  try {
    const catsRes = await categoryApi.list({ pageSize: 9999 })
    categoryOptions.value = catsRes.data?.list || []

    // 获取单位选项
    const prodsRes = await productApi.list({ pageSize: 9999, status: true })
    const productList = prodsRes.data?.list || []
    const unitSet = new Map<number, any>()
    for (const p of productList) {
      if (p.defaultUnit) unitSet.set(p.defaultUnit.id, p.defaultUnit)
    }
    unitOptions.value = Array.from(unitSet.values())
  } catch {}
  if (isEdit.value) {
    loadProduct(Number((route.params as any).id))
  }
})
</script>

<template>
  <BasicPage
    :title="isEdit ? '编辑商品' : '新建商品'"
    description="填写商品基本信息"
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
                <Label>商品编码 <span class="text-destructive">*</span></Label>
                <Input v-model="form.code" required :disabled="isEdit" />
              </div>
              <div class="space-y-2">
                <Label>商品名称 <span class="text-destructive">*</span></Label>
                <Input v-model="form.name" required />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label>简称</Label>
                <Input v-model="form.shortName" />
              </div>
              <div class="space-y-2">
                <Label>规格</Label>
                <Input v-model="form.spec" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label>型号</Label>
                <Input v-model="form.model" />
              </div>
              <div class="space-y-2">
                <Label>条码</Label>
                <Input v-model="form.barcode" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label>产地</Label>
                <Input v-model="form.origin" />
              </div>
              <div class="space-y-2">
                <Label>分类</Label>
                <Select
                  :model-value="form.categoryId ? String(form.categoryId) : undefined"
                  @update:model-value="(v: any) => form.categoryId = v ? Number(v) : undefined"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="请选择分类" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="c in categoryOptions" :key="c.id" :value="String(c.id)">
                      {{ c.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label>默认单位</Label>
                <Select
                  :model-value="form.defaultUnitId ? String(form.defaultUnitId) : undefined"
                  @update:model-value="(v: any) => form.defaultUnitId = v ? Number(v) : undefined"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="请选择单位" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="u in unitOptions" :key="u.id" :value="String(u.id)">
                      {{ u.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="space-y-2">
                <Label>采购单位</Label>
                <Select
                  :model-value="form.purchaseUnitId ? String(form.purchaseUnitId) : undefined"
                  @update:model-value="(v: any) => form.purchaseUnitId = v ? Number(v) : undefined"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="请选择单位" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="u in unitOptions" :key="u.id" :value="String(u.id)">
                      {{ u.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label>最低库存</Label>
                <Input v-model.number="form.minStock" type="number" step="0.01" />
              </div>
              <div class="space-y-2">
                <Label>最高库存</Label>
                <Input v-model.number="form.maxStock" type="number" step="0.01" />
              </div>
            </div>

            <div class="space-y-2">
              <Label>备注</Label>
              <Textarea v-model="form.notes" rows="3" />
            </div>

            <!-- 价格设置 -->
            <div class="space-y-3 pt-4 border-t">
              <div class="flex items-center justify-between">
                <Label class="text-base font-semibold">价格设置</Label>
                <Button type="button" size="sm" variant="outline" @click="addPriceRow">
                  <Plus class="mr-1 h-4 w-4" />添加价格
                </Button>
              </div>
              <div v-if="form.prices.length === 0" class="text-muted-foreground text-sm py-2">
                暂无价格设置，请点击「添加价格」
              </div>
              <div v-else class="space-y-2">
                <div v-for="(price, idx) in form.prices" :key="idx" class="flex items-center gap-3 p-3 border rounded-lg">
                  <div class="flex-1 grid grid-cols-4 gap-3">
                    <div class="space-y-1">
                      <Label class="text-xs">价格类型</Label>
                      <Select v-model="price.priceType">
                        <SelectTrigger class="h-8">
                          <SelectValue placeholder="选择类型" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem v-for="pt in priceTypeOptions" :key="pt.value" :value="pt.value">
                            {{ pt.label }}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div class="space-y-1">
                      <Label class="text-xs">价格</Label>
                      <Input v-model.number="price.price" type="number" min="0" step="0.01" class="h-8" placeholder="0.00" />
                    </div>
                    <div class="space-y-1">
                      <Label class="text-xs">最低起订量</Label>
                      <Input v-model.number="price.minQuantity" type="number" min="1" step="1" class="h-8" placeholder="1" />
                    </div>
                    <div class="space-y-1">
                      <Label class="text-xs">启用</Label>
                      <div class="flex items-center h-8">
                        <Switch v-model:checked="price.isActive" />
                      </div>
                    </div>
                  </div>
                  <Button type="button" variant="ghost" size="sm" class="text-destructive hover:text-destructive" @click="removePriceRow(idx)">
                    <Trash2 class="h-4 w-4" />
                  </Button>
                </div>
              </div>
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
