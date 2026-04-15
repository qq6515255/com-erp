<script setup lang="ts">
import { ref, computed } from 'vue'
import { Scan, Save, RefreshCw } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import { productApi, inventoryApi, warehouseApi } from '@/services/api'

// 扫码输入
const barcodeInput = ref('')
const isScanning = ref(false)

// 仓库选择
const selectedWarehouse = ref<string>('')
const warehouses = ref<any[]>([])

// 盘点商品列表
interface StocktakeItem {
  productId: number
  productCode: string
  productName: string
  spec?: string
  unit?: string
  systemQty: number // 系统库存
  actualQty: number | null // 实盘数量
  barcode: string
}

const stocktakeItems = ref<StocktakeItem[]>([])

// 统计
const totalItems = computed(() => stocktakeItems.value.length)
const checkedItems = computed(() => stocktakeItems.value.filter(i => i.actualQty !== null).length)
const differenceItems = computed(() => stocktakeItems.value.filter(i => {
  if (i.actualQty === null) return false
  return i.actualQty !== i.systemQty
}).length)

// 加载仓库列表
async function loadWarehouses() {
  try {
    const res = await warehouseApi.list({ pageSize: 100, status: true })
    if (res.code === 0 && res.data) {
      warehouses.value = res.data.list || []
    }
  } catch {
    // ignore
  }
}

// 处理扫码
async function handleScan() {
  const barcode = barcodeInput.value.trim()
  if (!barcode) return

  if (!selectedWarehouse.value) {
    toast.error('请先选择仓库')
    return
  }

  isScanning.value = true
  try {
    // 查询商品
    const productRes = await productApi.findByBarcode(barcode)
    if (productRes.code !== 0 || !productRes.data) {
      toast.error(`未找到条码: ${barcode}`)
      return
    }

    const product = productRes.data

    // 检查是否已存在
    const existing = stocktakeItems.value.find(item => item.barcode === barcode)
    if (existing) {
      // 已存在，聚焦到该行
      toast.info(`${product.name} 已在列表中`)
      return
    }

    // 查询库存
    const inventoryRes = await inventoryApi.byProduct(product.id)
    let systemQty = 0
    if (inventoryRes.code === 0 && inventoryRes.data) {
      const warehouseStock = inventoryRes.data.find(
        (s: any) => s.warehouseId === Number(selectedWarehouse.value)
      )
      systemQty = warehouseStock?.quantity || 0
    }

    stocktakeItems.value.push({
      productId: product.id,
      productCode: product.code,
      productName: product.name,
      spec: product.spec,
      unit: product.defaultUnit?.shortName,
      systemQty,
      actualQty: null,
      barcode,
    })
    toast.success(`已添加: ${product.name}`)
  } catch {
    toast.error('查询商品失败')
  } finally {
    barcodeInput.value = ''
    isScanning.value = false
    setTimeout(() => {
      document.getElementById('barcode-input')?.focus()
    }, 100)
  }
}

// 设置实盘数量
function setActualQty(index: number, qty: number) {
  stocktakeItems.value[index].actualQty = qty
}

// 计算差异
function getDifference(item: StocktakeItem): number | null {
  if (item.actualQty === null) return null
  return item.actualQty - item.systemQty
}

// 获取差异样式
function getDifferenceClass(item: StocktakeItem): string {
  const diff = getDifference(item)
  if (diff === null) return ''
  if (diff > 0) return 'text-green-600'
  if (diff < 0) return 'text-red-600'
  return ''
}

// 删除商品
function removeItem(index: number) {
  stocktakeItems.value.splice(index, 1)
}

// 清空列表
function clearAll() {
  stocktakeItems.value = []
}

// 提交盘点
async function submitStocktake() {
  if (!selectedWarehouse.value) {
    toast.error('请选择仓库')
    return
  }
  if (stocktakeItems.value.length === 0) {
    toast.error('请先扫描商品')
    return
  }

  const uncheckedItems = stocktakeItems.value.filter(i => i.actualQty === null)
  if (uncheckedItems.length > 0) {
    toast.error(`还有 ${uncheckedItems.length} 个商品未录入实盘数量`)
    return
  }

  try {
    // 批量调整库存
    const adjustments = stocktakeItems.value
      .filter(item => item.actualQty !== item.systemQty)
      .map(item => ({
        productId: item.productId,
        warehouseId: Number(selectedWarehouse.value),
        quantity: item.actualQty! - item.systemQty,
        reason: '盘点调整',
      }))

    if (adjustments.length === 0) {
      toast.success('盘点完成，无差异')
      clearAll()
      return
    }

    for (const adj of adjustments) {
      await inventoryApi.adjust(adj)
    }
    toast.success(`盘点完成，已调整 ${adjustments.length} 个商品库存`)
    clearAll()
  } catch {
    toast.error('提交盘点失败')
  }
}

// 初始化
onMounted(() => {
  loadWarehouses()
  document.getElementById('barcode-input')?.focus()
})
</script>

<template>
  <BasicPage
    title="扫码盘点"
    description="扫描商品条码进行库存盘点"
    sticky
  >
    <div class="grid gap-6 lg:grid-cols-3">
      <!-- 左侧：扫码区域 -->
      <div class="lg:col-span-1 space-y-4">
        <div class="rounded-lg border p-4 space-y-4">
          <div class="space-y-2">
            <Label>选择仓库 <span class="text-destructive">*</span></Label>
            <Select v-model="selectedWarehouse">
              <SelectTrigger>
                <SelectValue placeholder="请选择仓库" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="wh in warehouses"
                  :key="wh.id"
                  :value="String(wh.id)"
                >
                  {{ wh.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>扫描条码</Label>
            <div class="flex gap-2">
              <Input
                id="barcode-input"
                v-model="barcodeInput"
                placeholder="扫描或输入条码"
                @keyup.enter="handleScan"
                class="font-mono text-lg"
                :disabled="isScanning || !selectedWarehouse"
              />
              <Button @click="handleScan" :disabled="isScanning || !selectedWarehouse">
                <Scan class="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <!-- 统计信息 -->
        <div class="rounded-lg border p-4 space-y-2">
          <div class="flex justify-between text-sm">
            <span class="text-muted-foreground">商品种类</span>
            <span class="font-medium">{{ totalItems }}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-muted-foreground">已盘点</span>
            <span class="font-medium">{{ checkedItems }} / {{ totalItems }}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-muted-foreground">有差异</span>
            <span class="font-medium" :class="differenceItems > 0 ? 'text-orange-600' : ''">
              {{ differenceItems }}
            </span>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="flex gap-2">
          <Button variant="outline" class="flex-1" @click="clearAll">
            <RefreshCw class="mr-2 h-4 w-4" />
            清空
          </Button>
          <Button class="flex-1" @click="submitStocktake">
            <Save class="mr-2 h-4 w-4" />
            提交盘点
          </Button>
        </div>
      </div>

      <!-- 右侧：商品列表 -->
      <div class="lg:col-span-2">
        <div class="rounded-lg border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>商品编码</TableHead>
                <TableHead>商品名称</TableHead>
                <TableHead class="text-center">系统库存</TableHead>
                <TableHead class="text-center">实盘数量</TableHead>
                <TableHead class="text-center">差异</TableHead>
                <TableHead class="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="(item, index) in stocktakeItems" :key="item.barcode">
                <TableCell class="font-mono">{{ item.productCode }}</TableCell>
                <TableCell class="font-medium">{{ item.productName }}</TableCell>
                <TableCell class="text-center font-mono">{{ item.systemQty }}</TableCell>
                <TableCell class="text-center">
                  <Input
                    type="number"
                    :model-value="item.actualQty"
                    @update:model-value="setActualQty(index, Number($event))"
                    placeholder="输入"
                    class="w-20 text-center mx-auto"
                  />
                </TableCell>
                <TableCell class="text-center font-mono" :class="getDifferenceClass(item)">
                  {{ getDifference(item) !== null ? (getDifference(item)! > 0 ? '+' : '') + getDifference(item) : '-' }}
                </TableCell>
                <TableCell class="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    class="text-destructive hover:text-destructive"
                    @click="removeItem(index)"
                  >
                    删除
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow v-if="stocktakeItems.length === 0">
                <TableCell colspan="6" class="h-32 text-center text-muted-foreground">
                  选择仓库后扫描商品条码开始盘点
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  </BasicPage>
</template>
