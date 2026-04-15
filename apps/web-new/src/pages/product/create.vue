<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { FieldArray, useForm } from 'vee-validate'
import { ArrowLeft, Loader2, Plus, Trash2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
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

import type { ProductValidator } from './validators/product.validator'

import { productValidator } from './validators/product.validator'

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
] as const

// 初始表单值
const initialValues: ProductValidator = {
  code: '',
  name: '',
  shortName: '',
  categoryId: undefined,
  spec: '',
  model: '',
  origin: '',
  barcode: '',
  defaultUnitId: undefined,
  purchaseUnitId: undefined,
  minStock: undefined,
  maxStock: undefined,
  notes: '',
  prices: [],
}

// 使用 vee-validate + zod
const productFormSchema = toTypedSchema(productValidator)
const { handleSubmit, setValues } = useForm({
  validationSchema: productFormSchema,
  initialValues,
})

async function loadProduct(id: number) {
  try {
    const res = await productApi.detail(id)
    if (res.code === 0 && res.data) {
      const data = res.data
      setValues({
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
        prices: (data.prices ?? []).map((p: any) => ({
          id: p.id,
          priceType: p.priceType,
          price: Number(p.price),
          minQuantity: p.minQuantity ?? 1,
          isActive: p.isActive ?? true,
        })),
      })
    }
  } catch {
    toast.error('加载商品失败')
  }
}

const onSubmit = handleSubmit(async (formValues) => {
  submitting.value = true
  try {
    // 从 formValues 中提取 prices，不随商品一起提交
    const { prices, ...productData } = formValues

    if (isEdit.value) {
      const productId = Number((route.params as any).id)
      await productApi.update(productId, productData)

      // 处理价格：先获取现有价格，然后同步
      if (prices && prices.length > 0) {
        const existingPricesRes = await productApi.getPrices(productId)
        const existingPrices = existingPricesRes.data || []

        // 删除不再存在的价格
        for (const ep of existingPrices) {
          if (!prices.find(p => p.id === ep.id)) {
            await productApi.removePrice(productId, ep.id)
          }
        }

        // 添加或更新价格
        for (const price of prices) {
          if (price.id) {
            await productApi.updatePrice(productId, price.id, {
              price: price.price,
              minQuantity: price.minQuantity,
              isActive: price.isActive,
            })
          } else {
            await productApi.addPrice(productId, {
              priceType: price.priceType,
              price: price.price,
              minQuantity: price.minQuantity,
              isActive: price.isActive,
            })
          }
        }
      }
    } else {
      // 创建商品
      const res = await productApi.create(productData)
      const productId = res.data?.id

      // 如果有价格，逐个添加
      if (productId && prices && prices.length > 0) {
        for (const price of prices) {
          try {
            await productApi.addPrice(productId, {
              priceType: price.priceType,
              price: price.price,
              minQuantity: price.minQuantity,
              isActive: price.isActive,
            })
          } catch {
            toast.error(`添加价格失败：${price.priceType}`)
          }
        }
      }
    }
    toast.success(isEdit.value ? '更新成功' : '创建成功')
    router.push('/product/list')
  } catch {
    toast.error('保存失败')
  } finally {
    submitting.value = false
  }
})

function goBack() {
  router.push('/product/list')
}

// 添加价格行
function addPriceRow(push: (value: any) => void) {
  push({
    priceType: 'RETAIL',
    price: 0,
    minQuantity: 1,
    isActive: true,
  })
}

onMounted(async () => {
  try {
    const [catsRes, prodsRes] = await Promise.all([
      categoryApi.list({ pageSize: 9999 }),
      productApi.list({ pageSize: 9999, status: true }),
    ])
    categoryOptions.value = catsRes.data?.list || []

    // 提取唯一的单位选项
    const unitMap = new Map<number, any>()
    for (const p of prodsRes.data?.list || []) {
      if (p.defaultUnit) {
        unitMap.set(p.defaultUnit.id, p.defaultUnit)
      }
    }
    unitOptions.value = Array.from(unitMap.values())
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
          <form @submit="onSubmit" class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <FormField v-slot="{ componentField }" name="code">
                <FormItem>
                  <FormLabel>商品编码 <span class="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input v-bind="componentField" :disabled="isEdit" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>
              <FormField v-slot="{ componentField }" name="name">
                <FormItem>
                  <FormLabel>商品名称 <span class="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input v-bind="componentField" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <FormField v-slot="{ componentField }" name="shortName">
                <FormItem>
                  <FormLabel>简称</FormLabel>
                  <FormControl>
                    <Input v-bind="componentField" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>
              <FormField v-slot="{ componentField }" name="spec">
                <FormItem>
                  <FormLabel>规格</FormLabel>
                  <FormControl>
                    <Input v-bind="componentField" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <FormField v-slot="{ componentField }" name="model">
                <FormItem>
                  <FormLabel>型号</FormLabel>
                  <FormControl>
                    <Input v-bind="componentField" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>
              <FormField v-slot="{ componentField }" name="barcode">
                <FormItem>
                  <FormLabel>条码</FormLabel>
                  <FormControl>
                    <Input v-bind="componentField" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <FormField v-slot="{ componentField }" name="origin">
                <FormItem>
                  <FormLabel>产地</FormLabel>
                  <FormControl>
                    <Input v-bind="componentField" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>
              <FormField v-slot="{ componentField }" name="categoryId">
                <FormItem>
                  <FormLabel>分类</FormLabel>
                  <Select v-bind="componentField">
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="请选择分类" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem v-for="c in categoryOptions" :key="c.id" :value="c.id">
                        {{ c.name }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              </FormField>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <FormField v-slot="{ componentField }" name="defaultUnitId">
                <FormItem>
                  <FormLabel>默认单位</FormLabel>
                  <Select v-bind="componentField">
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="请选择单位" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem v-for="u in unitOptions" :key="u.id" :value="u.id">
                        {{ u.name }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              </FormField>
              <FormField v-slot="{ componentField }" name="purchaseUnitId">
                <FormItem>
                  <FormLabel>采购单位</FormLabel>
                  <Select v-bind="componentField">
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="请选择单位" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem v-for="u in unitOptions" :key="u.id" :value="u.id">
                        {{ u.name }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              </FormField>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <FormField v-slot="{ componentField }" name="minStock">
                <FormItem>
                  <FormLabel>最低库存</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" v-bind="componentField" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>
              <FormField v-slot="{ componentField }" name="maxStock">
                <FormItem>
                  <FormLabel>最高库存</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" v-bind="componentField" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              </FormField>
            </div>

            <FormField v-slot="{ componentField }" name="notes">
              <FormItem>
                <FormLabel>备注</FormLabel>
                <FormControl>
                  <Textarea rows="3" v-bind="componentField" />
                </FormControl>
                <FormMessage />
              </FormItem>
            </FormField>

            <!-- 价格设置 -->
            <div class="space-y-3 pt-4 border-t">
              <div class="flex items-center justify-between">
                <FormLabel class="text-base font-semibold">价格设置</FormLabel>
              </div>
              <FieldArray v-slot="{ fields, push, remove }" name="prices">
                <Button type="button" size="sm" variant="outline" @click="addPriceRow(push)">
                  <Plus class="mr-1 h-4 w-4" />添加价格
                </Button>
                <div v-if="fields.length === 0" class="text-muted-foreground text-sm py-2">
                  暂无价格设置，请点击「添加价格」
                </div>
                <div v-else class="space-y-2 mt-3">
                  <div v-for="(field, idx) in fields" :key="field.key" class="flex items-center gap-3 p-3 border rounded-lg">
                    <div class="flex-1 grid grid-cols-4 gap-3">
                      <FormField v-slot="{ componentField }" :name="`prices[${idx}].priceType`">
                        <FormItem>
                          <FormLabel class="text-xs">价格类型</FormLabel>
                          <Select v-bind="componentField">
                            <FormControl>
                              <SelectTrigger class="h-8">
                                <SelectValue placeholder="选择类型" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem v-for="pt in priceTypeOptions" :key="pt.value" :value="pt.value">
                                {{ pt.label }}
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      </FormField>
                      <FormField v-slot="{ componentField }" :name="`prices[${idx}].price`">
                        <FormItem>
                          <FormLabel class="text-xs">价格</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.01" class="h-8" placeholder="0.00" v-bind="componentField" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      </FormField>
                      <FormField v-slot="{ componentField }" :name="`prices[${idx}].minQuantity`">
                        <FormItem>
                          <FormLabel class="text-xs">最低起订量</FormLabel>
                          <FormControl>
                            <Input type="number" step="1" class="h-8" placeholder="1" v-bind="componentField" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      </FormField>
                      <FormField v-slot="{ componentField }" :name="`prices[${idx}].isActive`">
                        <FormItem>
                          <FormLabel class="text-xs">启用</FormLabel>
                          <div class="flex items-center h-8">
                            <FormControl>
                              <Switch v-bind="componentField" :checked="componentField.modelValue" @update:checked="componentField['onUpdate:modelValue']" />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      </FormField>
                    </div>
                    <Button type="button" variant="ghost" size="sm" class="text-destructive hover:text-destructive" @click="remove(idx)">
                      <Trash2 class="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </FieldArray>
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
