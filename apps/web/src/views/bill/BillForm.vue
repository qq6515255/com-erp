<template>
  <div class="max-w-5xl mx-auto space-y-6">
    <!-- 顶部标题栏 -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="mr-1 h-4 w-4" />返回
        </Button>
        <h1 class="text-xl font-semibold">{{ isEdit ? '编辑' : '新建' }}{{ billTypeLabel }}</h1>
      </div>
      <div class="flex items-center gap-3">
        <Button variant="outline" @click="goBack">取消</Button>
        <Button @click="handleSave" :disabled="saving">
          <Loader2 v-if="saving" class="mr-2 h-4 w-4 animate-spin" />
          {{ saving ? '保存中...' : '保存草稿' }}
        </Button>
        <Button v-if="!isEdit" @click="handleSaveAndSubmit" :disabled="saving">
          <Loader2 v-if="saving" class="mr-2 h-4 w-4 animate-spin" />
          保存并提交
        </Button>
      </div>
    </div>

    <!-- 基本信息卡片 -->
    <Card>
      <CardHeader>
        <CardTitle>基本信息</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-4 gap-4">
          <!-- 单据日期 -->
          <div class="space-y-2">
            <Label>单据日期 <span class="text-destructive">*</span></Label>
            <Input v-model="form.billDate" type="date" required />
          </div>

          <!-- 客户 -->
          <div v-if="showCustomer" class="space-y-2">
            <Label>客户 <span class="text-destructive">*</span></Label>
            <Select v-model="form.customerId">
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

          <!-- 供应商 -->
          <div v-if="showSupplier" class="space-y-2">
            <Label>供应商 <span class="text-destructive">*</span></Label>
            <Select v-model="form.supplierId">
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

          <!-- 仓库 -->
          <div class="space-y-2">
            <Label>仓库</Label>
            <Select v-model="form.warehouseId">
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

          <!-- 价格类型（仅销售类单据显示） -->
          <div v-if="showCustomer" class="space-y-2">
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

          <!-- 交货日期 -->
          <div v-if="showDelivery" class="space-y-2">
            <Label>交货日期</Label>
            <Input v-model="form.deliveryDate" type="date" />
          </div>

          <!-- 经手人 -->
          <div class="space-y-2">
            <Label>经手人</Label>
            <Input v-model="form.handler" placeholder="经手人" />
          </div>

          <!-- 部门 -->
          <div class="space-y-2">
            <Label>部门</Label>
            <Input v-model="form.department" placeholder="部门" />
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 商品明细卡片 -->
    <Card>
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle>商品明细</CardTitle>
        <div class="flex items-center gap-2">
          <Button size="sm" @click="addItem">
            <Plus class="mr-1 h-4 w-4" />添加商品
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <vxe-table
          ref="tableRef"
          :data="form.items"
          :edit-config="{ trigger: 'click', mode: 'cell' }"
          :keyboard-config="{ editMethod: handleKeyboardEdit }"
          show-overflow
          border
          stripe
          height="auto"
          empty-text="暂无明细，请点击「添加商品」"
        >
          <vxe-column type="seq" title="#" width="50" align="center" />
          <vxe-column field="productId" title="商品" min-width="200">
            <template #edit="{ row }">
              <ProductSelector
                v-model="row.productId"
                :products="productOptions"
                :price-type="form.priceType as any"
                @change="onProductChange(row, $event)"
              />
            </template>
            <template #default="{ row }">
              {{ getProductName(row.productId) }}
            </template>
          </vxe-column>
          <vxe-column field="spec" title="规格" width="100">
            <template #default="{ row }">
              <span class="text-muted-foreground">{{ getProductSpec(row.productId) }}</span>
            </template>
          </vxe-column>
          <vxe-column field="qty" title="数量" width="100" align="right">
            <template #edit="{ row }">
              <Input v-model.number="row.qty" type="number" min="0" step="0.01"
                class="h-8 text-right text-xs" @input="calcItemAmount(row)" />
            </template>
            <template #default="{ row }">
              <span class="font-mono">{{ row.qty }}</span>
            </template>
          </vxe-column>
          <vxe-column field="unitId" title="单位" width="100">
            <template #edit="{ row }">
              <UnitSelector
                v-model="row.unitId"
                :units="unitOptions"
                :allow-custom="true"
                :show-save-option="true"
                @change="onUnitChange(row, $event)"
                @create="onUnitCreate"
              />
            </template>
            <template #default="{ row }">
              {{ getUnitName(row.unitId) }}
            </template>
          </vxe-column>
          <vxe-column field="price" title="单价" width="120" align="right">
            <template #edit="{ row }">
              <Input v-model.number="row.price" type="number" min="0" step="0.01"
                class="h-8 text-right text-xs" @input="calcItemAmount(row)" />
            </template>
            <template #default="{ row }">
              <span class="font-mono">{{ formatCurrency(row.price) }}</span>
            </template>
          </vxe-column>
          <vxe-column field="amount" title="金额" width="120" align="right">
            <template #default="{ row }">
              <span class="font-mono">{{ formatCurrency(row.amount) }}</span>
            </template>
          </vxe-column>
          <vxe-column field="taxRate" title="税率%" width="90" align="right">
            <template #edit="{ row }">
              <Input v-model.number="row.taxRate" type="number" min="0" max="100" step="0.01"
                class="h-8 text-right text-xs" @input="calcItemAmount(row)" />
            </template>
            <template #default="{ row }">
              <span class="font-mono">{{ row.taxRate }}</span>
            </template>
          </vxe-column>
          <vxe-column field="taxAmount" title="税额" width="100" align="right">
            <template #default="{ row }">
              <span class="font-mono">{{ formatCurrency(row.taxAmount || 0) }}</span>
            </template>
          </vxe-column>
          <vxe-column title="操作" width="70" align="center" fixed="right">
            <template #default="{ $rowIndex }">
              <Button variant="ghost" size="sm" class="text-destructive hover:text-destructive h-7 text-xs"
                @click="removeItem($rowIndex)">
                <Trash2 class="h-4 w-4" />
              </Button>
            </template>
          </vxe-column>
        </vxe-table>

        <!-- 合计栏 -->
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

    <!-- 备注卡片 -->
    <Card>
      <CardHeader>
        <CardTitle>备注</CardTitle>
      </CardHeader>
      <CardContent>
        <Textarea v-model="form.notes" rows="3" placeholder="输入备注信息..." />
      </CardContent>
    </Card>

    <!-- 关联单据卡片（仅编辑模式显示） -->
    <Card v-if="isEdit">
      <CardHeader>
        <CardTitle>关联单据</CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="loadingReferences" class="text-center py-4 text-muted-foreground">
          加载中...
        </div>
        <div v-else-if="!references.length && !referencedBy.length" class="text-center py-4 text-muted-foreground">
          暂无关联单据
        </div>
        <div v-else class="space-y-4">
          <!-- 引用的单据 -->
          <div v-if="references.length">
            <div class="text-sm text-muted-foreground mb-2">引用的单据</div>
            <div class="flex flex-wrap gap-2">
              <Button
                v-for="ref in references"
                :key="ref.id"
                variant="outline"
                size="sm"
                class="cursor-pointer"
                @click="navigateToBill(ref.bill)"
              >
                {{ BILL_TYPE_LABEL[ref.bill.billType as keyof typeof BILL_TYPE_LABEL] || ref.bill.billType }}
                {{ ref.bill.billNo }}
              </Button>
            </div>
          </div>
          <!-- 被引用的单据 -->
          <div v-if="referencedBy.length">
            <div class="text-sm text-muted-foreground mb-2">被以下单据引用</div>
            <div class="flex flex-wrap gap-2">
              <Button
                v-for="ref in referencedBy"
                :key="ref.id"
                variant="outline"
                size="sm"
                class="cursor-pointer"
                @click="navigateToBill(ref.bill)"
              >
                {{ BILL_TYPE_LABEL[ref.bill.billType as keyof typeof BILL_TYPE_LABEL] || ref.bill.billType }}
                {{ ref.bill.billNo }}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 验证错误提示 AlertDialog -->
    <AlertDialog :open="validationDialogOpen" @update:open="validationDialogOpen = $event">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>提示</AlertDialogTitle>
          <AlertDialogDescription>{{ validationMessage }}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction @click="validationDialogOpen = false">知道了</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>

    <!-- 操作失败提示 AlertDialog -->
    <AlertDialog :open="errorDialogOpen" @update:open="errorDialogOpen = $event">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>操作失败</AlertDialogTitle>
          <AlertDialogDescription>{{ errorMessage }}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction @click="errorDialogOpen = false">知道了</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { billApi, productApi, customerApi, supplierApi, warehouseApi, unitApi } from '@/api'
import { BillType, BILL_TYPE_LABEL, formatCurrency } from '@dream-crm/shared'
import { toast } from 'vue-sonner'
import { useHotkey } from '@/composables/useHotkey'

// 价格类型选项
const priceTypeOptions = [
  { value: 'RETAIL', label: '零售价' },
  { value: 'WHOLESALE', label: '批发价' },
  { value: 'MEMBER', label: '会员价' },
  { value: 'VIP', label: 'VIP价' },
]

// shadcn-vue 组件
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'

// lucide 图标
import { ArrowLeft, Plus, Loader2, Trash2 } from 'lucide-vue-next'

// 单据相关组件
import ProductSelector from '@/components/bill/ProductSelector.vue'
import UnitSelector from '@/components/bill/UnitSelector.vue'

// vxe-table 类型
import type { VxeTableInstance } from 'vxe-table'

const route = useRoute()
const router = useRouter()

// 单据类型，从路由 meta 获取
const billType = computed(() => (route.meta.billType as string) || 'DELIVERY')
const billId = computed(() => route.params.id ? Number(route.params.id) : undefined)
const isEdit = computed(() => !!billId.value)
const billTypeLabel = computed(() => (BILL_TYPE_LABEL as any)[billType.value] || '单据')

// 自动保存相关
const autoSaveKey = computed(() => `bill_draft_${billType.value}_${billId.value || 'new'}`)
const autoSaveEnabled = ref(true)
let autoSaveTimer: ReturnType<typeof setInterval> | null = null

// 保存草稿到 localStorage
function saveDraftToLocal() {
  if (!autoSaveEnabled.value) return
  try {
    const draft = {
      form: { ...form },
      savedAt: new Date().toISOString(),
    }
    localStorage.setItem(autoSaveKey.value, JSON.stringify(draft))
  } catch {
    // localStorage 不可用时静默失败
  }
}

// 从 localStorage 恢复草稿
function restoreDraftFromLocal() {
  try {
    const saved = localStorage.getItem(autoSaveKey.value)
    if (saved) {
      const draft = JSON.parse(saved)
      if (draft.form) {
        Object.assign(form, draft.form)
        toast.success('已恢复上次未保存的草稿')
        return true
      }
    }
  } catch {
    // localStorage 不可用时静默失败
  }
  return false
}

// 清除本地草稿
function clearLocalDraft() {
  localStorage.removeItem(autoSaveKey.value)
}

// 启动自动保存定时器（30秒间隔）
function startAutoSave() {
  if (autoSaveTimer) clearInterval(autoSaveTimer)
  autoSaveTimer = setInterval(() => {
    saveDraftToLocal()
  }, 30000) // 30秒
}

// 停止自动保存
function stopAutoSave() {
  if (autoSaveTimer) {
    clearInterval(autoSaveTimer)
    autoSaveTimer = null
  }
}

// 根据单据类型决定显示哪些字段
const showCustomer = computed(() => [
  BillType.DELIVERY, BillType.SALES_ORDER, BillType.SALES_RETURN, BillType.QUOTATION,
].includes(billType.value as BillType))

const showSupplier = computed(() => [
  BillType.PURCHASE_ORDER, BillType.PURCHASE_IN, BillType.PURCHASE_RETURN, BillType.SUPPLIER_QUOTE,
].includes(billType.value as BillType))

const showDelivery = computed(() => [
  BillType.DELIVERY, BillType.SALES_ORDER, BillType.PURCHASE_ORDER,
].includes(billType.value as BillType))

// 下拉选项
const productOptions = ref<any[]>([])
const customerOptions = ref<any[]>([])
const supplierOptions = ref<any[]>([])
const warehouseOptions = ref<any[]>([])
const unitOptions = ref<any[]>([])

// vxe-table 引用
const tableRef = ref<VxeTableInstance | null>(null)

// 键盘编辑处理 - 支持 Tab/Enter 切换单元格
function handleKeyboardEdit({ row, column, $table }: any) {
  $table.setEditCell(row, column)
}

// 表单数据
const saving = ref(false)

// 替换 alert() 的对话框状态
const validationDialogOpen = ref(false)
const validationMessage = ref('')
const errorDialogOpen = ref(false)
const errorMessage = ref('')

const form = reactive({
  billType: billType.value,
  billDate: new Date().toISOString().split('T')[0],
  customerId: undefined as string | undefined,
  supplierId: undefined as string | undefined,
  warehouseId: undefined as string | undefined,
  priceType: 'RETAIL' as string, // 价格类型，默认零售价
  deliveryDate: undefined as string | undefined,
  deliveryMethod: undefined as string | undefined,
  handler: undefined as string | undefined,
  department: undefined as string | undefined,
  notes: undefined as string | undefined,
  items: [] as BillFormItem[],
})

interface BillFormItem {
  productId: string
  qty: number
  unitId: string
  price: number
  amount: number
  taxRate: number
  taxAmount: number
  lossRate: number
  warehouseId: string | undefined
  batchNo: string
  notes: string
}

function createEmptyItem(): BillFormItem {
  return {
    productId: '',
    qty: 1,
    unitId: '',
    price: 0,
    amount: 0,
    taxRate: 0,
    taxAmount: 0,
    lossRate: 0,
    warehouseId: undefined,
    batchNo: '',
    notes: '',
  }
}

// 监听表单变化，触发自动保存
watch(
  () => ({ ...form }),
  () => {
    if (autoSaveEnabled.value) {
      saveDraftToLocal()
    }
  },
  { deep: true }
)

// 计算字段
const totalAmount = computed(() => form.items.reduce((sum, i) => sum + (i.amount || 0), 0))
const totalTax = computed(() => form.items.reduce((sum, i) => sum + (i.taxAmount || 0), 0))

// 商品选择变更 — ProductSelector 的 change 事件传递完整的 product 对象
function onProductChange(item: BillFormItem, product: any) {
  if (product) {
    item.unitId = String(product.defaultUnitId || '')
    // 根据价格类型自动填充单价
    if (showCustomer.value) {
      // 销售类单据：根据选择的价格类型填充价格
      const priceInfo = product.prices?.find((p: any) => p.priceType === form.priceType)
      item.price = priceInfo?.price || product.prices?.[0]?.price || 0
    } else {
      // 采购类单据：默认取第一个价格或0
      item.price = product.prices?.[0]?.price || 0
    }
    calcItemAmount(item)
  }
}

// 单位变更处理
function onUnitChange(_item: BillFormItem, _unit: any) {
  // 单位变更时无需特殊处理，v-model 已更新 item.unitId
  // 可在此处添加单位换算逻辑（如不同单位间的数量/价格转换）
}

// 单位创建处理 — 将新单位添加到单位列表
async function onUnitCreate(unitName: string): Promise<any> {
  try {
    const newUnit = await unitApi.create({ name: unitName, shortName: unitName })
    unitOptions.value.push(newUnit)
    return newUnit
  } catch (err) {
    toast.error('创建单位失败')
    // 返回临时数据，让用户可以继续操作
    const tempUnit = {
      id: Date.now(),
      name: unitName,
      shortName: unitName,
    }
    unitOptions.value.push(tempUnit)
    return tempUnit
  }
}

function getProductSpec(productId: string): string {
  const p = productOptions.value.find(p => String(p.id) === productId)
  return p?.spec || ''
}

function getProductName(productId: string): string {
  const p = productOptions.value.find(p => String(p.id) === productId)
  return p ? `${p.code} - ${p.name}` : ''
}

function getUnitName(unitId: string): string {
  const u = unitOptions.value.find(u => String(u.id) === unitId)
  return u ? (u.shortName || u.name) : ''
}

// 计算行金额
function calcItemAmount(item: BillFormItem) {
  item.amount = Math.round((item.qty || 0) * (item.price || 0) * 10000) / 10000
  item.taxAmount = Math.round(item.amount * (item.taxRate || 0) / 100 * 10000) / 10000
}

// 添加/删除行
function addItem() {
  form.items.push(createEmptyItem())
}

function removeItem(idx: number) {
  form.items.splice(idx, 1)
}

// 加载选项数据
async function loadOptions() {
  try {
    const [products, customers, suppliers, warehouses] = await Promise.all([
      productApi.list({ pageSize: 9999, status: true }),
      customerApi.list({ pageSize: 9999, status: true }),
      supplierApi.list({ pageSize: 9999, status: true }),
      warehouseApi.list({ pageSize: 9999, status: true }),
    ])

    productOptions.value = (products as any).data?.list || (products as any).list || []
    customerOptions.value = (customers as any).data?.list || (customers as any).list || []
    supplierOptions.value = (suppliers as any).data?.list || (suppliers as any).list || []
    warehouseOptions.value = (warehouses as any).data?.list || (warehouses as any).list || []

    // 收集所有单位
    const unitSet = new Map<number, any>()
    for (const p of productOptions.value) {
      if (p.defaultUnit) unitSet.set(p.defaultUnit.id, p.defaultUnit)
    }
    unitOptions.value = Array.from(unitSet.values())

    // 单位数据从商品的 defaultUnit 中收集
    // 后续可新增 unitApi 从后端直接获取计量单位列表
  } catch (e) {
    toast.error('加载选项失败')
  }
}

// 加载编辑数据
async function loadBillData() {
  if (!billId.value) return
  try {
    const res = await billApi.detail(billId.value)
    const bill = res
    form.billDate = bill.billDate?.split('T')[0] || form.billDate
    form.customerId = bill.customerId ? String(bill.customerId) : undefined
    form.supplierId = bill.supplierId ? String(bill.supplierId) : undefined
    form.warehouseId = bill.warehouseId ? String(bill.warehouseId) : undefined
    form.deliveryDate = bill.deliveryDate?.split('T')[0]
    form.deliveryMethod = bill.deliveryMethod
    form.handler = bill.handler
    form.department = bill.department
    form.notes = bill.notes
    form.items = (bill.items || []).map((i: any) => ({
      productId: String(i.productId || ''),
      qty: Number(i.qty),
      unitId: String(i.unitId || ''),
      price: Number(i.price),
      amount: Number(i.amount),
      taxRate: Number(i.taxRate || 0),
      taxAmount: Number(i.taxAmount || 0),
      lossRate: Number(i.lossRate || 0),
      warehouseId: i.warehouseId ? String(i.warehouseId) : undefined,
      batchNo: i.batchNo || '',
      notes: i.notes || '',
    }))
  } catch (e) {
    toast.error('加载单据失败')
  }
}

// 保存
async function handleSave() {
  if (!validateForm()) return
  saving.value = true
  try {
    const payload = buildPayload()
    if (isEdit.value && billId.value) {
      await billApi.update(billId.value, payload)
    } else {
      await billApi.create(payload)
    }
    // 保存成功，清除本地草稿
    clearLocalDraft()
    goBack()
  } catch {
    errorMessage.value = '保存失败，请检查数据后重试'
    errorDialogOpen.value = true
  } finally {
    saving.value = false
  }
}

// 保存并提交
async function handleSaveAndSubmit() {
  if (!validateForm()) return
  saving.value = true
  try {
    const payload = buildPayload()
    const res = await billApi.create(payload)
    const bill = res
    if (bill?.id) {
      await billApi.submit(bill.id)
    }
    goBack()
  } catch {
    errorMessage.value = '保存提交失败，请检查数据后重试'
    errorDialogOpen.value = true
  } finally {
    saving.value = false
  }
}

// 构建 payload
function buildPayload() {
  return {
    billType: billType.value,
    billDate: form.billDate,
    customerId: form.customerId ? Number(form.customerId) : undefined,
    supplierId: form.supplierId ? Number(form.supplierId) : undefined,
    warehouseId: form.warehouseId ? Number(form.warehouseId) : undefined,
    deliveryDate: form.deliveryDate,
    deliveryMethod: form.deliveryMethod,
    handler: form.handler,
    department: form.department,
    notes: form.notes,
    items: form.items.filter(i => i.productId).map((i, idx) => ({
      lineNo: idx + 1,
      productId: Number(i.productId),
      qty: i.qty,
      unitId: Number(i.unitId) || 0,
      price: i.price,
      amount: i.amount,
      taxRate: i.taxRate,
      taxAmount: i.taxAmount,
      lossRate: i.lossRate,
      warehouseId: i.warehouseId ? Number(i.warehouseId) : undefined,
      batchNo: i.batchNo || undefined,
      notes: i.notes || undefined,
    })),
  }
}

// 验证 — 使用 AlertDialog 替代 alert()
function validateForm(): boolean {
  if (!form.billDate) {
    validationMessage.value = '请选择单据日期'
    validationDialogOpen.value = true
    return false
  }
  if (showCustomer.value && !form.customerId) {

    validationMessage.value = '请选择客户'
    validationDialogOpen.value = true
    return false
  }
  if (showSupplier.value && !form.supplierId) {
    validationMessage.value = '请选择供应商'
    validationDialogOpen.value = true
    return false
  }
  const validItems = form.items.filter(i => i.productId)
  if (validItems.length === 0) {
    validationMessage.value = '请至少添加一条商品明细'
    validationDialogOpen.value = true
    return false
  }
  for (const item of validItems) {
    if (!item.qty || item.qty <= 0) {
      validationMessage.value = '商品数量必须大于0'
      validationDialogOpen.value = true
      return false
    }
    if (!item.unitId) {
      validationMessage.value = '请选择单位'
      validationDialogOpen.value = true
      return false
    }
  }
  return true
}

function goBack() {
  router.back()
}

// 引用链相关状态
interface BillReferenceItem {
  id: number
  billType: string
  billNo: string
  status: string
  finalAmount: number
}

interface BillReference {
  id: number
  referenceType: string
  createdAt: string
  bill: BillReferenceItem
}

const loadingReferences = ref(false)
const references = ref<BillReference[]>([])
const referencedBy = ref<BillReference[]>([])

// 加载引用链数据
async function loadReferences() {
  if (!billId.value) return
  loadingReferences.value = true
  try {
    const [refsData, refByData] = await Promise.all([
      billApi.getReferences(billId.value),
      billApi.getReferencedBy(billId.value),
    ])
    references.value = refsData as BillReference[]
    referencedBy.value = refByData as BillReference[]
  } catch {
    // 加载关联单据失败时静默处理
  } finally {
    loadingReferences.value = false
  }
}

// 单据类型到路由路径的映射
const billTypeRouteMap: Record<string, string> = {
  DELIVERY: 'delivery',
  PURCHASE_ORDER: 'purchase-order',
  PURCHASE_IN: 'purchase-in',
  PURCHASE_RETURN: 'purchase-return',
  SALES_ORDER: 'sales-order',
  SALES_RETURN: 'sales-return',
  QUOTATION: 'quotation',
  SUPPLIER_QUOTE: 'supplier-quote',
  ASSEMBLY: 'assembly',
  STOCK_SURPLUS: 'stock-surplus',
  STOCK_LOSS: 'stock-loss',
  STOCK_OUT: 'stock-out',
  STOCK_IN: 'stock-in',
}

// 跳转到关联单据
function navigateToBill(bill: BillReferenceItem) {
  const routePath = billTypeRouteMap[bill.billType]
  if (routePath) {
    router.push(`/bills/${routePath}/${bill.id}/edit`)
  }
}

// 快捷键支持
const { register } = useHotkey()

onMounted(async () => {
  await loadOptions()
  if (isEdit.value) {
    await loadBillData()
    // 加载关联单据引用链
    await loadReferences()
  } else {
    // 尝试恢复本地草稿
    const restored = restoreDraftFromLocal()
    if (!restored) {
      // 默认添加一行空明细
      addItem()
    }
  }
  // 启动自动保存
  startAutoSave()

  // 注册 Ctrl+S 快捷键保存
  register({
    key: 's',
    ctrl: true,
    description: '保存单据',
    action: handleSave,
  })
})

onUnmounted(() => {
  stopAutoSave()
})
</script>
