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
        <Button size="sm" @click="addItem">
          <Plus class="mr-1 h-4 w-4" />添加商品
        </Button>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-8">#</TableHead>
                <TableHead class="min-w-[200px]">商品</TableHead>
                <TableHead class="min-w-[60px]">规格</TableHead>
                <TableHead class="w-24 text-right">数量</TableHead>
                <TableHead class="w-24">单位</TableHead>
                <TableHead class="w-28 text-right">单价</TableHead>
                <TableHead class="w-28 text-right">金额</TableHead>
                <TableHead class="w-24 text-right">税率%</TableHead>
                <TableHead class="w-28 text-right">税额</TableHead>
                <TableHead class="w-16 text-center">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="(item, idx) in form.items" :key="idx">
                <TableCell class="text-muted-foreground">{{ idx + 1 }}</TableCell>
                <TableCell>
                  <Select v-model="item.productId" @update:model-value="onProductChange(item)">
                    <SelectTrigger class="h-8 text-xs">
                      <SelectValue placeholder="选择商品" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="p in productOptions" :key="p.id" :value="String(p.id)">
                        {{ p.code }} - {{ p.name }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell class="text-muted-foreground">{{ getProductSpec(item.productId) }}</TableCell>
                <TableCell>
                  <Input v-model.number="item.qty" type="number" min="0" step="0.01"
                    class="h-8 text-right text-xs" @input="calcItemAmount(item)" />
                </TableCell>
                <TableCell>
                  <Select v-model="item.unitId">
                    <SelectTrigger class="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem v-for="u in unitOptions" :key="u.id" :value="String(u.id)">
                        {{ u.shortName || u.name }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Input v-model.number="item.price" type="number" min="0" step="0.01"
                    class="h-8 text-right text-xs" @input="calcItemAmount(item)" />
                </TableCell>
                <TableCell class="text-right font-mono">{{ formatCurrency(item.amount) }}</TableCell>
                <TableCell>
                  <Input v-model.number="item.taxRate" type="number" min="0" max="100" step="0.01"
                    class="h-8 text-right text-xs" @input="calcItemAmount(item)" />
                </TableCell>
                <TableCell class="text-right font-mono">{{ formatCurrency(item.taxAmount || 0) }}</TableCell>
                <TableCell class="text-center">
                  <Button variant="ghost" size="sm" class="text-destructive hover:text-destructive h-7 text-xs"
                    @click="removeItem(idx)">
                    删除
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow v-if="form.items.length === 0">
                <TableCell colspan="10" class="h-24 text-center text-muted-foreground">
                  暂无明细，请点击"添加商品"
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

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
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { billApi, productApi, customerApi, supplierApi, warehouseApi } from '@/api'
import { BillType, BILL_TYPE_LABEL, formatCurrency } from '@dream-crm/shared'
import { toast } from 'vue-sonner'

// shadcn-vue 组件
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'

// lucide 图标
import { ArrowLeft, Plus, Loader2 } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

// 单据类型，从路由 meta 获取
const billType = computed(() => (route.meta.billType as string) || 'DELIVERY')
const billId = computed(() => route.params.id ? Number(route.params.id) : undefined)
const isEdit = computed(() => !!billId.value)
const billTypeLabel = computed(() => (BILL_TYPE_LABEL as any)[billType.value] || '单据')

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

// 计算字段
const totalAmount = computed(() => form.items.reduce((sum, i) => sum + (i.amount || 0), 0))
const totalTax = computed(() => form.items.reduce((sum, i) => sum + (i.taxAmount || 0), 0))

// 商品选择变更 — 注意 Select 的 v-model 已绑定 item.productId，
// 这里只需要处理选中后的联动逻辑
function onProductChange(item: BillFormItem) {
  const product = productOptions.value.find(p => String(p.id) === item.productId)
  if (product) {
    item.unitId = String(product.defaultUnitId || '')
    // 如果是销售类，取零售价；采购类取参考价
    if (showCustomer.value) {
      const retailPrice = product.prices?.find((p: any) => p.priceType === 'RETAIL')
      item.price = retailPrice?.price || 0
    } else {
      const purchasePrice = product.prices?.find((p: any) => p.priceType === 'PURCHASE')
      item.price = purchasePrice?.price || 0
    }
    calcItemAmount(item)
  }
}

function getProductSpec(productId: string): string {
  const p = productOptions.value.find(p => String(p.id) === productId)
  return p?.spec || ''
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

// formatCurrency 已从 @dream-crm/shared 导入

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
      await billApi.create(payload) // 暂用 create，后端需要 update 接口
    } else {
      await billApi.create(payload)
    }
    goBack()
  } catch (e) {
    console.error('保存失败:', e)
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
  } catch (e) {
    console.error('保存提交失败:', e)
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

onMounted(async () => {
  await loadOptions()
  if (isEdit.value) {
    await loadBillData()
  } else {
    // 默认添加一行空明细
    addItem()
  }
})
</script>
