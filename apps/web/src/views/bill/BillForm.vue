<template>
  <div class="space-y-6">
    <!-- 顶部标题栏 -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <button @click="goBack" class="text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]">
          ← 返回
        </button>
        <h1 class="text-xl font-semibold">{{ isEdit ? '编辑' : '新建' }}{{ billTypeLabel }}</h1>
      </div>
      <div class="flex items-center gap-3">
        <button @click="goBack" class="px-4 py-2 border border-[var(--color-border)] rounded-lg text-sm hover:bg-[var(--color-muted)]">
          取消
        </button>
        <button @click="handleSave" :disabled="saving"
          class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-hover)] disabled:opacity-50">
          {{ saving ? '保存中...' : '保存草稿' }}
        </button>
        <button v-if="!isEdit" @click="handleSaveAndSubmit" :disabled="saving"
          class="px-4 py-2 bg-[var(--color-success)] text-white rounded-lg text-sm hover:opacity-90 disabled:opacity-50">
          保存并提交
        </button>
      </div>
    </div>

    <!-- 基本信息 -->
    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 space-y-4">
      <h2 class="font-medium text-base border-b border-[var(--color-border)] pb-3">基本信息</h2>
      <div class="grid grid-cols-4 gap-4">
        <!-- 单据日期 -->
        <div>
          <label class="block text-sm text-[var(--color-muted-foreground)] mb-1">单据日期 <span class="text-red-500">*</span></label>
          <input type="date" v-model="form.billDate"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
        </div>

        <!-- 客户/供应商 -->
        <div v-if="showCustomer">
          <label class="block text-sm text-[var(--color-muted-foreground)] mb-1">客户 <span class="text-red-500">*</span></label>
          <select v-model="form.customerId"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]">
            <option :value="undefined">请选择客户</option>
            <option v-for="c in customerOptions" :key="c.id" :value="c.id">{{ c.name }}（{{ c.code }}）</option>
          </select>
        </div>
        <div v-if="showSupplier">
          <label class="block text-sm text-[var(--color-muted-foreground)] mb-1">供应商 <span class="text-red-500">*</span></label>
          <select v-model="form.supplierId"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]">
            <option :value="undefined">请选择供应商</option>
            <option v-for="s in supplierOptions" :key="s.id" :value="s.id">{{ s.name }}（{{ s.code }}）</option>
          </select>
        </div>

        <!-- 仓库 -->
        <div>
          <label class="block text-sm text-[var(--color-muted-foreground)] mb-1">仓库</label>
          <select v-model="form.warehouseId"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]">
            <option :value="undefined">请选择仓库</option>
            <option v-for="w in warehouseOptions" :key="w.id" :value="w.id">{{ w.name }}</option>
          </select>
        </div>

        <!-- 交货日期 -->
        <div v-if="showDelivery">
          <label class="block text-sm text-[var(--color-muted-foreground)] mb-1">交货日期</label>
          <input type="date" v-model="form.deliveryDate"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
        </div>

        <!-- 经手人 -->
        <div>
          <label class="block text-sm text-[var(--color-muted-foreground)] mb-1">经手人</label>
          <input v-model="form.handler" placeholder="经手人"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
        </div>

        <!-- 部门 -->
        <div>
          <label class="block text-sm text-[var(--color-muted-foreground)] mb-1">部门</label>
          <input v-model="form.department" placeholder="部门"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
        </div>
      </div>
    </div>

    <!-- 明细行 -->
    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 space-y-4">
      <div class="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
        <h2 class="font-medium text-base">商品明细</h2>
        <button @click="addItem"
          class="px-3 py-1.5 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-hover)]">
          + 添加商品
        </button>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-[var(--color-muted)]">
            <tr>
              <th class="px-3 py-2 text-left font-medium w-8">#</th>
              <th class="px-3 py-2 text-left font-medium min-w-[200px]">商品</th>
              <th class="px-3 py-2 text-left font-medium min-w-[60px]">规格</th>
              <th class="px-3 py-2 text-right font-medium w-24">数量</th>
              <th class="px-3 py-2 text-left font-medium w-24">单位</th>
              <th class="px-3 py-2 text-right font-medium w-28">单价</th>
              <th class="px-3 py-2 text-right font-medium w-28">金额</th>
              <th class="px-3 py-2 text-right font-medium w-24">税率%</th>
              <th class="px-3 py-2 text-right font-medium w-28">税额</th>
              <th class="px-3 py-2 text-center font-medium w-16">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in form.items" :key="idx" class="border-t border-[var(--color-border)]">
              <td class="px-3 py-2 text-[var(--color-muted-foreground)]">{{ idx + 1 }}</td>
              <td class="px-3 py-2">
                <select v-model="item.productId" @change="onProductChange(item)"
                  class="w-full px-2 py-1 border border-[var(--color-border)] rounded bg-[var(--color-background)] text-sm outline-none">
                  <option :value="0">选择商品</option>
                  <option v-for="p in productOptions" :key="p.id" :value="p.id">{{ p.code }} - {{ p.name }}</option>
                </select>
              </td>
              <td class="px-3 py-2 text-[var(--color-muted-foreground)]">{{ getProductSpec(item.productId) }}</td>
              <td class="px-3 py-2">
                <input type="number" v-model.number="item.qty" @input="calcItemAmount(item)" min="0" step="0.01"
                  class="w-full px-2 py-1 border border-[var(--color-border)] rounded bg-[var(--color-background)] text-sm text-right outline-none" />
              </td>
              <td class="px-3 py-2">
                <select v-model="item.unitId"
                  class="w-full px-2 py-1 border border-[var(--color-border)] rounded bg-[var(--color-background)] text-sm outline-none">
                  <option v-for="u in unitOptions" :key="u.id" :value="u.id">{{ u.shortName || u.name }}</option>
                </select>
              </td>
              <td class="px-3 py-2">
                <input type="number" v-model.number="item.price" @input="calcItemAmount(item)" min="0" step="0.01"
                  class="w-full px-2 py-1 border border-[var(--color-border)] rounded bg-[var(--color-background)] text-sm text-right outline-none" />
              </td>
              <td class="px-3 py-2 text-right font-mono">{{ formatCurrency(item.amount) }}</td>
              <td class="px-3 py-2">
                <input type="number" v-model.number="item.taxRate" @input="calcItemAmount(item)" min="0" max="100" step="0.01"
                  class="w-full px-2 py-1 border border-[var(--color-border)] rounded bg-[var(--color-background)] text-sm text-right outline-none" />
              </td>
              <td class="px-3 py-2 text-right font-mono">{{ formatCurrency(item.taxAmount || 0) }}</td>
              <td class="px-3 py-2 text-center">
                <button @click="removeItem(idx)" class="text-[var(--color-destructive)] hover:underline text-xs">删除</button>
              </td>
            </tr>
            <tr v-if="form.items.length === 0">
              <td colspan="10" class="px-3 py-6 text-center text-[var(--color-muted-foreground)]">暂无明细，请点击"添加商品"</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 合计栏 -->
      <div class="flex justify-end pt-3 border-t border-[var(--color-border)]">
        <div class="space-y-1 text-sm">
          <div class="flex justify-between gap-8">
            <span class="text-[var(--color-muted-foreground)]">金额合计：</span>
            <span class="font-mono">{{ formatCurrency(totalAmount) }}</span>
          </div>
          <div class="flex justify-between gap-8">
            <span class="text-[var(--color-muted-foreground)]">税额合计：</span>
            <span class="font-mono">{{ formatCurrency(totalTax) }}</span>
          </div>
          <div class="flex justify-between gap-8 text-base font-semibold">
            <span>价税合计：</span>
            <span class="font-mono text-[var(--color-primary)]">{{ formatCurrency(totalAmount + totalTax) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 备注 -->
    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 space-y-3">
      <h2 class="font-medium text-base">备注</h2>
      <textarea v-model="form.notes" rows="3" placeholder="输入备注信息..."
        class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none focus:ring-2 focus:ring-[var(--color-primary)] resize-none"></textarea>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { billApi, productApi, customerApi, supplierApi, warehouseApi } from '@/api'
import { BillType, BILL_TYPE_LABEL } from '@dream-crm/shared'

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

const form = reactive({
  billType: billType.value,
  billDate: new Date().toISOString().split('T')[0],
  customerId: undefined as number | undefined,
  supplierId: undefined as number | undefined,
  warehouseId: undefined as number | undefined,
  deliveryDate: undefined as string | undefined,
  deliveryMethod: undefined as string | undefined,
  handler: undefined as string | undefined,
  department: undefined as string | undefined,
  notes: undefined as string | undefined,
  items: [] as BillFormItem[],
})

interface BillFormItem {
  productId: number
  qty: number
  unitId: number
  price: number
  amount: number
  taxRate: number
  taxAmount: number
  lossRate: number
  warehouseId: number | undefined
  batchNo: string
  notes: string
}

function createEmptyItem(): BillFormItem {
  return {
    productId: 0,
    qty: 1,
    unitId: 0,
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

// 商品选择变更
function onProductChange(item: BillFormItem) {
  const product = productOptions.value.find(p => p.id === item.productId)
  if (product) {
    item.unitId = product.defaultUnitId || 0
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

function getProductSpec(productId: number): string {
  const p = productOptions.value.find(p => p.id === productId)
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

// 格式化
function formatCurrency(val: number): string {
  return '¥' + (val || 0).toFixed(2)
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
    // 如果商品没有 defaultUnit，用仓库列表中的单位（简化处理）
    unitOptions.value = Array.from(unitSet.values())
    // 如果没找到单位，添加几个常用的
    if (unitOptions.value.length === 0) {
      unitOptions.value = [
        { id: 1, name: '个', shortName: '个' },
        { id: 2, name: '箱', shortName: '箱' },
        { id: 3, name: '卷', shortName: '卷' },
        { id: 4, name: '件', shortName: '件' },
        { id: 5, name: '吨', shortName: '吨' },
      ]
    }
  } catch (e) {
    console.error('加载选项失败:', e)
  }
}

// 加载编辑数据
async function loadBillData() {
  if (!billId.value) return
  try {
    const res = await billApi.detail(billId.value)
    const bill = (res as any).data || res
    form.billDate = bill.billDate?.split('T')[0] || form.billDate
    form.customerId = bill.customerId
    form.supplierId = bill.supplierId
    form.warehouseId = bill.warehouseId
    form.deliveryDate = bill.deliveryDate?.split('T')[0]
    form.deliveryMethod = bill.deliveryMethod
    form.handler = bill.handler
    form.department = bill.department
    form.notes = bill.notes
    form.items = (bill.items || []).map((i: any) => ({
      productId: i.productId,
      qty: Number(i.qty),
      unitId: i.unitId,
      price: Number(i.price),
      amount: Number(i.amount),
      taxRate: Number(i.taxRate || 0),
      taxAmount: Number(i.taxAmount || 0),
      lossRate: Number(i.lossRate || 0),
      warehouseId: i.warehouseId,
      batchNo: i.batchNo || '',
      notes: i.notes || '',
    }))
  } catch (e) {
    console.error('加载单据失败:', e)
  }
}

// 保存
async function handleSave() {
  if (!validateForm()) return
  saving.value = true
  try {
    const payload = {
      billType: billType.value,
      billDate: form.billDate,
      customerId: form.customerId,
      supplierId: form.supplierId,
      warehouseId: form.warehouseId,
      deliveryDate: form.deliveryDate,
      deliveryMethod: form.deliveryMethod,
      handler: form.handler,
      department: form.department,
      notes: form.notes,
      items: form.items.filter(i => i.productId > 0).map((i, idx) => ({
        lineNo: idx + 1,
        productId: i.productId,
        qty: i.qty,
        unitId: i.unitId,
        price: i.price,
        amount: i.amount,
        taxRate: i.taxRate,
        taxAmount: i.taxAmount,
        lossRate: i.lossRate,
        warehouseId: i.warehouseId,
        batchNo: i.batchNo || undefined,
        notes: i.notes || undefined,
      })),
    }

    if (isEdit.value && billId.value) {
      await billApi.create(payload) // 暂用 create，后端需要 update 接口
    } else {
      await billApi.create(payload)
    }
    goBack()
  } catch (e) {
    console.error('保存失败:', e)
    alert('保存失败，请检查数据后重试')
  } finally {
    saving.value = false
  }
}

// 保存并提交
async function handleSaveAndSubmit() {
  if (!validateForm()) return
  saving.value = true
  try {
    const payload = {
      billType: billType.value,
      billDate: form.billDate,
      customerId: form.customerId,
      supplierId: form.supplierId,
      warehouseId: form.warehouseId,
      deliveryDate: form.deliveryDate,
      deliveryMethod: form.deliveryMethod,
      handler: form.handler,
      department: form.department,
      notes: form.notes,
      items: form.items.filter(i => i.productId > 0).map((i, idx) => ({
        lineNo: idx + 1,
        productId: i.productId,
        qty: i.qty,
        unitId: i.unitId,
        price: i.price,
        amount: i.amount,
        taxRate: i.taxRate,
        taxAmount: i.taxAmount,
        lossRate: i.lossRate,
        warehouseId: i.warehouseId,
        batchNo: i.batchNo || undefined,
        notes: i.notes || undefined,
      })),
    }

    const res = await billApi.create(payload)
    const bill = (res as any).data || res
    if (bill?.id) {
      await billApi.submit(bill.id)
    }
    goBack()
  } catch (e) {
    console.error('保存提交失败:', e)
    alert('保存提交失败，请检查数据后重试')
  } finally {
    saving.value = false
  }
}

// 验证
function validateForm(): boolean {
  if (!form.billDate) {
    alert('请选择单据日期')
    return false
  }
  if (showCustomer.value && !form.customerId) {
    alert('请选择客户')
    return false
  }
  if (showSupplier.value && !form.supplierId) {
    alert('请选择供应商')
    return false
  }
  const validItems = form.items.filter(i => i.productId > 0)
  if (validItems.length === 0) {
    alert('请至少添加一条商品明细')
    return false
  }
  for (const item of validItems) {
    if (!item.qty || item.qty <= 0) {
      alert('商品数量必须大于0')
      return false
    }
    if (!item.unitId) {
      alert('请选择单位')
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
