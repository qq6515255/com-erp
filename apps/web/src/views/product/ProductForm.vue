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
              <div class="flex gap-2">
                <Input id="barcode" v-model="form.barcode" class="flex-1" />
                <BarcodePrint v-if="isEdit && form.barcode" :product="productForPrint" />
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label for="origin">产地</Label>
              <Input id="origin" v-model="form.origin" />
            </div>
            <div class="space-y-2">
              <Label for="categoryId">分类</Label>
              <Select v-model="form.categoryId" @update:model-value="(v: any) => form.categoryId = v ? Number(v) : undefined">
                <SelectTrigger><SelectValue placeholder="请选择分类" /></SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="c in categoryOptions" :key="c.id" :value="String(c.id)">{{ c.name }}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label for="defaultUnitId">默认单位</Label>
              <Select v-model="form.defaultUnitId" @update:model-value="(v: any) => form.defaultUnitId = v ? Number(v) : undefined">
                <SelectTrigger><SelectValue placeholder="请选择单位" /></SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="u in unitOptions" :key="u.id" :value="String(u.id)">{{ u.name }}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label for="purchaseUnitId">采购单位</Label>
              <Select v-model="form.purchaseUnitId" @update:model-value="(v: any) => form.purchaseUnitId = v ? Number(v) : undefined">
                <SelectTrigger><SelectValue placeholder="请选择单位" /></SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="u in unitOptions" :key="u.id" :value="String(u.id)">{{ u.name }}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label for="minStock">最低库存</Label>
              <Input id="minStock" v-model.number="form.minStock" type="number" step="0.01" />
            </div>
            <div class="space-y-2">
              <Label for="maxStock">最高库存</Label>
              <Input id="maxStock" v-model.number="form.maxStock" type="number" step="0.01" />
            </div>
          </div>

          <div class="space-y-2">
            <Label for="notes">备注</Label>
            <Textarea id="notes" v-model="form.notes" rows="3" />
          </div>

          <!-- 多价格设置区域 -->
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
                        <SelectItem v-for="pt in priceTypeOptions" :key="pt.value" :value="pt.value">{{ pt.label }}</SelectItem>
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
import { productApi, categoryApi } from '@/api'
import { toast } from 'vue-sonner'
import { useHotkey } from '@/composables/useHotkey'

import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Loader2, Plus, Trash2 } from 'lucide-vue-next'
import BarcodePrint from '@/components/scanner/BarcodePrint.vue'

// 价格类型选项
const priceTypeOptions = [
  { value: 'RETAIL', label: '零售价' },
  { value: 'WHOLESALE', label: '批发价' },
  { value: 'MEMBER', label: '会员价' },
  { value: 'VIP', label: 'VIP价' },
  { value: 'CUSTOM', label: '自定义' },
]

const route = useRoute()
const router = useRouter()
const isEdit = computed(() => !!route.params.id)
const submitting = ref(false)
const categoryOptions = ref<any[]>([])
const unitOptions = ref<any[]>([])

// 用于打印条码的商品数据
const productForPrint = computed(() => ({
  id: Number(route.params.id) || 0,
  code: form.code,
  name: form.name,
  barcode: form.barcode,
}))

// 快捷键支持
const { register } = useHotkey()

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
    const data = await productApi.detail(id)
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
  } catch (e) {
    toast.error('加载商品失败')
  }
}

async function handleSubmit() {
  submitting.value = true
  try {
    let productId: number | null = isEdit.value ? Number(route.params.id) : null

    // 保存商品基本信息
    if (isEdit.value) {
      await productApi.update(productId!, form)
    } else {
      const newProduct = await productApi.create(form)
      productId = newProduct.id
    }

    // 保存价格设置
    if (productId) {
      // 获取现有价格
      const existingPrices = await productApi.getPrices(productId)
      const existingIds = new Set(existingPrices.map((p: any) => p.id))

      // 处理每个价格项
      for (const price of form.prices) {
        if (price.id && existingIds.has(price.id)) {
          // 更新现有价格
          await productApi.updatePrice(productId, price.id, {
            price: price.price,
            minQuantity: price.minQuantity,
            isActive: price.isActive,
          })
          existingIds.delete(price.id)
        } else {
          // 添加新价格
          await productApi.addPrice(productId, {
            priceType: price.priceType,
            price: price.price,
            minQuantity: price.minQuantity,
            isActive: price.isActive,
          })
        }
      }

      // 删除不再存在价格
      for (const id of existingIds) {
        await productApi.removePrice(productId, id as number)
      }
    }

    toast.success(isEdit.value ? '更新成功' : '创建成功')
    router.push('/products')
  } catch (e) {
    toast.error('保存失败')
  } finally {
    submitting.value = false
  }
}

// 添加价格行
function addPriceRow() {
  form.prices.push({
    priceType: 'RETAIL',
    price: 0,
    minQuantity: 1,
    isActive: true,
  })
}

// 删除价格行
function removePriceRow(idx: number) {
  form.prices.splice(idx, 1)
}

onMounted(async () => {
  try {
    const cats = await categoryApi.list({ pageSize: 9999 })
    categoryOptions.value = (cats as any).list || []

    // 从商品数据中收集单位选项（与 BillForm 一致）
    const prods = await productApi.list({ pageSize: 9999, status: true })
    const productList = (prods as any).data?.list || (prods as any).list || []
    const unitSet = new Map<number, any>()
    for (const p of productList) {
      if (p.defaultUnit) unitSet.set(p.defaultUnit.id, p.defaultUnit)
    }
    unitOptions.value = Array.from(unitSet.values())
  } catch {}
  if (isEdit.value) {
    loadProduct(Number(route.params.id))
  }

  // 注册 Ctrl+S 快捷键保存
  register({
    key: 's',
    ctrl: true,
    description: '保存商品',
    action: handleSubmit,
  })
})
</script>
