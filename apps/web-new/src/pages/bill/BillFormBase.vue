<script setup lang="ts">
import { ArrowLeft, Loader2, Plus, Trash2, Keyboard } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

// 静态正则表达式，避免每次调用时重新编译
const DASH_TO_UNDERSCORE_REGEX = /-/g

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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import ProductSelector from '@/components/bill/ProductSelector.vue'

import { billApi, productApi, customerApi, supplierApi, warehouseApi } from '@/services/api'
import { useTableKeyboard, getShortcutTips } from '@/composables/useTableKeyboard'

const props = defineProps<{
  billType: string
  title: string
}>()

const route = useRoute()
const router = useRouter()
// 使用类型断言获取 route.params.id
const routeId = computed(() => {
  const id = (route.params as any).id
  return typeof id === 'string' ? id : undefined
})
const isEdit = computed(() => !!routeId.value && routeId.value !== 'create')
const submitting = ref(false)

// 选项数据
const customerOptions = ref<any[]>([])
const supplierOptions = ref<any[]>([])
const warehouseOptions = ref<any[]>([])
const productOptions = ref<any[]>([])

// 单据类型配置
const billTypeConfig: Record<string, { showCustomer: boolean; showSupplier: boolean; showDelivery: boolean }> = {
  'purchase-order': { showCustomer: false, showSupplier: true, showDelivery: true },
  'purchase-in': { showCustomer: false, showSupplier: true, showDelivery: false },
  'purchase-return': { showCustomer: false, showSupplier: true, showDelivery: false },
  'quotation': { showCustomer: true, showSupplier: false, showDelivery: true },
  'sales-order': { showCustomer: true, showSupplier: false, showDelivery: true },
  'delivery': { showCustomer: true, showSupplier: false, showDelivery: false },
  'sales-return': { showCustomer: true, showSupplier: false, showDelivery: false },
  'stock-in': { showCustomer: false, showSupplier: false, showDelivery: false },
  'stock-out': { showCustomer: false, showSupplier: false, showDelivery: false },
  'stock-surplus': { showCustomer: false, showSupplier: false, showDelivery: false },
  'stock-loss': { showCustomer: false, showSupplier: false, showDelivery: false },
  'assembly': { showCustomer: false, showSupplier: false, showDelivery: false },
}

const config = computed(() => billTypeConfig[props.billType] || { showCustomer: false, showSupplier: false, showDelivery: false })

// 价格类型选项
const priceTypeOptions = [
  { value: 'RETAIL', label: '零售价' },
  { value: 'WHOLESALE', label: '批发价' },
  { value: 'MEMBER', label: '会员价' },
]

const form = reactive({
  billDate: new Date().toISOString().slice(0, 10),
  customerId: undefined as number | undefined,
  supplierId: undefined as number | undefined,
  warehouseId: undefined as number | undefined,
  priceType: 'RETAIL',
  deliveryDate: '',
  handler: '',
  department: '',
  notes: '',
  items: [] as Array<{
    productId: number | undefined
    qty: number
    unitId: number | undefined
    price: number
    amount: number
    taxRate: number
    taxAmount: number
  }>,
})

// 当前选中行索引
const currentRowIndex = ref(-1)

// 表格快捷键
const { setRowIndex } = useTableKeyboard({
  onInsert: () => addItem(),
  onDelete: () => {
    if (currentRowIndex.value >= 0 && currentRowIndex.value < form.items.length) {
      removeItem(currentRowIndex.value)
    }
  },
  onEdit: () => {
    // F2 编辑模式由表格组件处理
  },
  enabled: true,
})

// 快捷键提示
const shortcutTips = getShortcutTips()

// 计算合计
const totalAmount = computed(() => form.items.reduce((sum, item) => sum + (item.amount || 0), 0))
const totalTax = computed(() => form.items.reduce((sum, item) => sum + (item.taxAmount || 0), 0))

function calcItemAmount(item: any) {
  item.amount = Number((item.qty * item.price).toFixed(2))
  item.taxAmount = Number((item.amount * item.taxRate / 100).toFixed(2))
}

function addItem() {
  form.items.push({
    productId: undefined,
    qty: 1,
    unitId: undefined,
    price: 0,
    amount: 0,
    taxRate: 0,
    taxAmount: 0,
  })
}

// 批量添加商品
function addProducts(products: any[]) {
  for (const product of products) {
    form.items.push({
      productId: product.id,
      qty: 1,
      unitId: product.defaultUnitId,
      price: product.price || product.defaultPrice || 0,
      amount: product.price || product.defaultPrice || 0,
      taxRate: 0,
      taxAmount: 0,
    })
  }
}

function removeItem(idx: number) {
  form.items.splice(idx, 1)
}

function onProductChange(row: any) {
  const product = productOptions.value.find(p => p.id === Number(row.productId))
  if (product) {
    row.unitId = product.defaultUnitId
    row.price = product.defaultPrice || 0
    calcItemAmount(row)
  }
}

async function loadBill(id: number) {
  try {
    const res = await billApi.detail(id)
    if (res.code === 0 && res.data) {
      Object.assign(form, {
        billDate: res.data.billDate,
        customerId: res.data.customerId || undefined,
        supplierId: res.data.supplierId || undefined,
        warehouseId: res.data.warehouseId || undefined,
        priceType: res.data.priceType || 'RETAIL',
        deliveryDate: res.data.deliveryDate || '',
        handler: res.data.handler || '',
        department: res.data.department || '',
        notes: res.data.notes || '',
        items: (res.data.items || []).map((item: any) => ({
          productId: item.productId,
          qty: item.qty,
          unitId: item.unitId,
          price: Number(item.price),
          amount: Number(item.amount),
          taxRate: Number(item.taxRate || 0),
          taxAmount: Number(item.taxAmount || 0),
        })),
      })
    }
  } catch {
    toast.error('加载单据失败')
  }
}

async function handleSubmit() {
  if (!form.billDate) {
    toast.error('请选择单据日期')
    return
  }
  if (form.items.length === 0) {
    toast.error('请添加商品明细')
    return
  }
  submitting.value = true
  try {
    const payload = {
      ...form,
      billType: props.billType.toUpperCase().replace(DASH_TO_UNDERSCORE_REGEX, '_'),
      items: form.items.map((item, idx) => ({
        lineNo: idx + 1,
        productId: item.productId,
        qty: item.qty,
        unitId: item.unitId,
        price: item.price,
        amount: item.amount,
        taxRate: item.taxRate,
        taxAmount: item.taxAmount,
      })),
    }
    if (isEdit.value) {
      await billApi.update(Number(routeId.value), payload)
    } else {
      await billApi.create(payload)
    }
    toast.success(isEdit.value ? '更新成功' : '创建成功')
    router.push(`/bill/${props.billType}`)
  } catch {
    toast.error('保存失败')
  } finally {
    submitting.value = false
  }
}

function goBack() {
  router.push(`/bill/${props.billType}`)
}

function formatCurrency(value: number) {
  return value.toFixed(2)
}

onMounted(async () => {
  try {
    const [customersRes, suppliersRes, warehousesRes, productsRes] = await Promise.all([
      customerApi.list({ pageSize: 9999 }),
      supplierApi.list({ pageSize: 9999 }),
      warehouseApi.list({ pageSize: 9999 }),
      productApi.list({ pageSize: 9999, status: true }),
    ])
    customerOptions.value = customersRes.data?.list || []
    supplierOptions.value = suppliersRes.data?.list || []
    warehouseOptions.value = warehousesRes.data?.list || []
    productOptions.value = productsRes.data?.list || []
  } catch {}
  if (isEdit.value) {
    loadBill(Number(routeId.value))
  }
})
</script>

<template>
  <BasicPage
    :title="isEdit ? `编辑${title}` : `新建${title}`"
    description="填写单据信息"
    sticky
  >
    <template #actions>
      <Button variant="outline" size="sm" @click="goBack">
        <ArrowLeft class="mr-2 h-4 w-4" />
        返回
      </Button>
    </template>

    <div class="max-w-5xl mx-auto space-y-6">
      <!-- 基本信息 -->
      <Card>
        <CardHeader>
          <CardTitle>基本信息</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="grid grid-cols-4 gap-4">
            <div class="space-y-2">
              <Label>单据日期 <span class="text-destructive">*</span></Label>
              <Input v-model="form.billDate" type="date" required />
            </div>

            <div v-if="config.showCustomer" class="space-y-2">
              <Label>客户 <span class="text-destructive">*</span></Label>
              <Select
                :model-value="form.customerId ? String(form.customerId) : undefined"
                @update:model-value="(v: any) => form.customerId = v ? Number(v) : undefined"
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择客户" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="c in customerOptions" :key="c.id" :value="String(c.id)">
                    {{ c.name }}（{{ c.code }}）
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div v-if="config.showSupplier" class="space-y-2">
              <Label>供应商 <span class="text-destructive">*</span></Label>
              <Select
                :model-value="form.supplierId ? String(form.supplierId) : undefined"
                @update:model-value="(v: any) => form.supplierId = v ? Number(v) : undefined"
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择供应商" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="s in supplierOptions" :key="s.id" :value="String(s.id)">
                    {{ s.name }}（{{ s.code }}）
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="space-y-2">
              <Label>仓库</Label>
              <Select
                :model-value="form.warehouseId ? String(form.warehouseId) : undefined"
                @update:model-value="(v: any) => form.warehouseId = v ? Number(v) : undefined"
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择仓库" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="w in warehouseOptions" :key="w.id" :value="String(w.id)">
                    {{ w.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div v-if="config.showCustomer" class="space-y-2">
              <Label>价格类型</Label>
              <Select v-model="form.priceType">
                <SelectTrigger>
                  <SelectValue placeholder="请选择价格类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="pt in priceTypeOptions" :key="pt.value" :value="pt.value">
                    {{ pt.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div v-if="config.showDelivery" class="space-y-2">
              <Label>交货日期</Label>
              <Input v-model="form.deliveryDate" type="date" />
            </div>

            <div class="space-y-2">
              <Label>经手人</Label>
              <Input v-model="form.handler" placeholder="经手人" />
            </div>

            <div class="space-y-2">
              <Label>部门</Label>
              <Input v-model="form.department" placeholder="部门" />
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- 商品明细 -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between">
          <div class="flex items-center gap-2">
            <CardTitle>商品明细</CardTitle>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger as-child>
                  <Button variant="ghost" size="icon" class="h-6 w-6">
                    <Keyboard class="h-4 w-4 text-muted-foreground" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right" class="max-w-xs">
                  <p class="text-xs">{{ shortcutTips }}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <div class="flex gap-2">
            <ProductSelector
              mode="multiple"
              placeholder="批量添加商品..."
              @change="addProducts"
            />
            <Button size="sm" variant="outline" @click="addItem">
              <Plus class="mr-1 h-4 w-4" />添加行
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div class="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-12">#</TableHead>
                  <TableHead>商品</TableHead>
                  <TableHead class="w-24 text-right">数量</TableHead>
                  <TableHead class="w-24">单位</TableHead>
                  <TableHead class="w-28 text-right">单价</TableHead>
                  <TableHead class="w-28 text-right">金额</TableHead>
                  <TableHead class="w-20 text-right">税率%</TableHead>
                  <TableHead class="w-24 text-right">税额</TableHead>
                  <TableHead class="w-16 text-center">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow
                  v-for="(item, idx) in form.items"
                  :key="idx"
                  :class="{ 'bg-muted/50': currentRowIndex === idx }"
                  @click="setRowIndex(idx)"
                >
                  <TableCell class="text-center">{{ idx + 1 }}</TableCell>
                  <TableCell>
                    <Select
                      :model-value="item.productId ? String(item.productId) : undefined"
                      @update:model-value="(v: any) => { item.productId = v ? Number(v) : undefined; onProductChange(item) }"
                    >
                      <SelectTrigger class="h-8">
                        <SelectValue placeholder="选择商品" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem v-for="p in productOptions" :key="p.id" :value="String(p.id)">
                          {{ p.code }} - {{ p.name }}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Input v-model.number="item.qty" type="number" min="0" step="0.01" class="h-8 text-right" @input="calcItemAmount(item)" />
                  </TableCell>
                  <TableCell>
                    <Select
                      :model-value="item.unitId ? String(item.unitId) : undefined"
                      @update:model-value="(v: any) => item.unitId = v ? Number(v) : undefined"
                    >
                      <SelectTrigger class="h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem
                          v-for="p in productOptions.filter(prod => prod.id === item.productId)"
                          :key="p.id"
                          :value="String(p.defaultUnitId)"
                        >
                          {{ p.defaultUnit?.shortName || p.defaultUnit?.name || '-' }}
                        </SelectItem>
                        <!-- 如果没有匹配的商品，显示当前选中值 -->
                        <SelectItem
                          v-if="item.unitId && !productOptions.find(p => p.id === item.productId)"
                          :value="String(item.unitId)"
                        >
                          单位 {{ item.unitId }}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Input v-model.number="item.price" type="number" min="0" step="0.01" class="h-8 text-right" @input="calcItemAmount(item)" />
                  </TableCell>
                  <TableCell class="text-right font-mono">{{ formatCurrency(item.amount) }}</TableCell>
                  <TableCell>
                    <Input v-model.number="item.taxRate" type="number" min="0" max="100" step="0.01" class="h-8 text-right" @input="calcItemAmount(item)" />
                  </TableCell>
                  <TableCell class="text-right font-mono">{{ formatCurrency(item.taxAmount) }}</TableCell>
                  <TableCell class="text-center">
                    <Button variant="ghost" size="sm" class="text-destructive hover:text-destructive h-7" @click="removeItem(idx)">
                      <Trash2 class="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
                <TableRow v-if="form.items.length === 0">
                  <TableCell colspan="9" class="h-16 text-center text-muted-foreground">
                    暂无明细，请点击「添加商品」
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <!-- 合计 -->
          <div class="flex justify-end pt-4 border-t mt-4">
            <div class="space-y-1 text-sm">
              <div class="flex justify-between gap-8">
                <span class="text-muted-foreground">金额合计：</span>
                <span class="font-mono">{{ formatCurrency(totalAmount) }}</span>
              </div>
              <div class="flex justify-between gap-8">
                <span class="text-muted-foreground">税额合计：</span>
                <span class="font-mono">{{ formatCurrency(totalTax) }}</span>
              </div>
              <div class="flex justify-between gap-8 text-base font-semibold">
                <span>价税合计：</span>
                <span class="font-mono text-primary">{{ formatCurrency(totalAmount + totalTax) }}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- 备注 -->
      <Card>
        <CardHeader>
          <CardTitle>备注</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea v-model="form.notes" rows="3" placeholder="输入备注信息..." />
        </CardContent>
      </Card>

      <!-- 操作按钮 -->
      <div class="flex justify-end gap-3">
        <Button variant="outline" @click="goBack">取消</Button>
        <Button :disabled="submitting" @click="handleSubmit">
          <Loader2 v-if="submitting" class="mr-2 h-4 w-4 animate-spin" />
          {{ submitting ? '提交中...' : '保存' }}
        </Button>
      </div>
    </div>
  </BasicPage>
</template>
