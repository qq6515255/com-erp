<script setup lang="ts">
import { ref, computed } from 'vue'
import { Scan, Trash2, Printer, Send } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { useRouter } from 'vue-router'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

import { productApi, billApi, warehouseApi } from '@/services/api'

const router = useRouter()

// 扫码输入
const barcodeInput = ref('')
const isScanning = ref(false)

// 单据信息
const selectedWarehouse = ref<string>('')
const remark = ref('')
const warehouses = ref<any[]>([])

// 已扫描商品列表
interface ScannedItem {
  productId: number
  productCode: string
  productName: string
  spec?: string
  unit?: string
  quantity: number
  barcode: string
}

const scannedItems = ref<ScannedItem[]>([])

// 合计数量
const totalQuantity = computed(() => {
  return scannedItems.value.reduce((sum, item) => sum + item.quantity, 0)
})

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

  isScanning.value = true
  try {
    // 查询商品
    const res = await productApi.findByBarcode(barcode)
    if (res.code === 0 && res.data) {
      const product = res.data
      // 检查是否已存在
      const existing = scannedItems.value.find(item => item.barcode === barcode)
      if (existing) {
        existing.quantity += 1
        toast.success(`${product.name} 数量+1`)
      } else {
        scannedItems.value.push({
          productId: product.id,
          productCode: product.code,
          productName: product.name,
          spec: product.spec,
          unit: product.defaultUnit?.shortName,
          quantity: 1,
          barcode,
        })
        toast.success(`已添加: ${product.name}`)
      }
    } else {
      toast.error(`未找到条码: ${barcode}`)
    }
  } catch {
    toast.error('查询商品失败')
  } finally {
    barcodeInput.value = ''
    isScanning.value = false
    // 聚焦输入框
    setTimeout(() => {
      document.getElementById('barcode-input')?.focus()
    }, 100)
  }
}

// 修改数量
function updateQuantity(index: number, delta: number) {
  const item = scannedItems.value[index]
  const newQty = item.quantity + delta
  if (newQty > 0) {
    item.quantity = newQty
  }
}

// 删除商品
function removeItem(index: number) {
  scannedItems.value.splice(index, 1)
}

// 清空列表
function clearAll() {
  scannedItems.value = []
  remark.value = ''
}

// 提交单据
async function submitBill() {
  if (!selectedWarehouse.value) {
    toast.error('请选择仓库')
    return
  }
  if (scannedItems.value.length === 0) {
    toast.error('请先扫描商品')
    return
  }

  try {
    const billData = {
      billType: 'DELIVERY',
      warehouseId: Number(selectedWarehouse.value),
      items: scannedItems.value.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
      remark: remark.value,
    }

    const res = await billApi.create(billData)
    if (res.code === 0) {
      toast.success('单据创建成功')
      // 跳转到单据详情
      router.push(`/bill/delivery/${res.data.id}`)
    } else {
      toast.error(res.message || '创建失败')
    }
  } catch {
    toast.error('创建单据失败')
  }
}

// 初始化
onMounted(() => {
  loadWarehouses()
  // 自动聚焦扫码输入框
  document.getElementById('barcode-input')?.focus()
})
</script>

<template>
  <BasicPage
    title="扫码开单"
    description="扫描商品条码快速创建送货单"
    sticky
  >
    <div class="grid gap-6 lg:grid-cols-3">
      <!-- 左侧：扫码区域 -->
      <div class="lg:col-span-1 space-y-4">
        <div class="rounded-lg border p-4 space-y-4">
          <div class="space-y-2">
            <Label>扫描条码</Label>
            <div class="flex gap-2">
              <Input
                id="barcode-input"
                v-model="barcodeInput"
                placeholder="扫描或输入条码"
                @keyup.enter="handleScan"
                class="font-mono text-lg"
                :disabled="isScanning"
              />
              <Button @click="handleScan" :disabled="isScanning">
                <Scan class="h-4 w-4" />
              </Button>
            </div>
          </div>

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
            <Label>备注</Label>
            <Textarea v-model="remark" placeholder="输入备注信息" rows="3" />
          </div>
        </div>

        <!-- 统计信息 -->
        <div class="rounded-lg border p-4 space-y-2">
          <div class="flex justify-between text-sm">
            <span class="text-muted-foreground">商品种类</span>
            <span class="font-medium">{{ scannedItems.length }}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-muted-foreground">合计数量</span>
            <span class="font-medium">{{ totalQuantity }}</span>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="flex gap-2">
          <Button variant="outline" class="flex-1" @click="clearAll">
            <Trash2 class="mr-2 h-4 w-4" />
            清空
          </Button>
          <Button class="flex-1" @click="submitBill">
            <Send class="mr-2 h-4 w-4" />
            提交
          </Button>
        </div>
      </div>

      <!-- 右侧：商品列表 -->
      <div class="lg:col-span-2">
        <div class="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>商品编码</TableHead>
                <TableHead>商品名称</TableHead>
                <TableHead class="hidden md:table-cell">规格</TableHead>
                <TableHead class="hidden sm:table-cell">单位</TableHead>
                <TableHead class="text-center">数量</TableHead>
                <TableHead class="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="(item, index) in scannedItems" :key="item.barcode">
                <TableCell class="font-mono">{{ item.productCode }}</TableCell>
                <TableCell class="font-medium">{{ item.productName }}</TableCell>
                <TableCell class="hidden md:table-cell text-muted-foreground">
                  {{ item.spec || '-' }}
                </TableCell>
                <TableCell class="hidden sm:table-cell">
                  {{ item.unit || '-' }}
                </TableCell>
                <TableCell class="text-center">
                  <div class="flex items-center justify-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      class="h-6 w-6 p-0"
                      @click="updateQuantity(index, -1)"
                    >
                      -
                    </Button>
                    <span class="w-8 text-center font-mono">{{ item.quantity }}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      class="h-6 w-6 p-0"
                      @click="updateQuantity(index, 1)"
                    >
                      +
                    </Button>
                  </div>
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
              <TableRow v-if="scannedItems.length === 0">
                <TableCell colspan="6" class="h-32 text-center text-muted-foreground">
                  扫描商品条码开始添加商品
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  </BasicPage>
</template>
