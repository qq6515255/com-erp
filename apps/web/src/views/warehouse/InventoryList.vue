<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Input v-model="keyword" placeholder="搜索商品编码/名称" class="w-64" @keyup.enter="handleSearch" />
        <Button @click="handleSearch" size="sm">搜索</Button>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="handleExport"><Download class="mr-2 h-4 w-4" />导出</Button>
        <Button @click="openAdjustForm"><Plus class="mr-2 h-4 w-4" />库存调整</Button>
      </div>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card v-for="s in summary" :key="s.label">
        <CardHeader class="pb-2"><CardTitle class="text-sm font-medium text-muted-foreground">{{ s.label }}</CardTitle></CardHeader>
        <CardContent><div class="text-2xl font-bold">{{ s.value }}</div></CardContent>
      </Card>
    </div>
    <div class="rounded-lg border">
      <Table>
        <TableHeader><TableRow><TableHead>商品</TableHead><TableHead>仓库</TableHead><TableHead class="text-right">库存数量</TableHead><TableHead class="text-right">库存金额</TableHead><TableHead class="text-right">预警线</TableHead><TableHead class="text-right">操作</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-medium">{{ item.product?.name || '-' }}</TableCell>
            <TableCell>{{ item.warehouse?.name || '-' }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.quantity }}</TableCell>
            <TableCell class="text-right font-mono">{{ formatCurrency(item.totalCost) }}</TableCell>
            <TableCell class="text-right"><Badge v-if="item.isAlert" variant="destructive">低于预警</Badge><span v-else class="text-muted-foreground">{{ item.minStock || '-' }}</span></TableCell>
            <TableCell class="text-right">
              <Button variant="ghost" size="sm" @click="quickAdjust(item)">调整</Button>
            </TableCell>
          </TableRow>
          <TableRow v-if="!table.state.loading && table.state.list.length === 0"><TableCell colspan="6" class="h-24 text-center text-muted-foreground">暂无数据</TableCell></TableRow>
        </TableBody>
      </Table>
    </div>
    <div class="flex items-center justify-between text-sm">
      <span class="text-muted-foreground">共 {{ table.state.total }} 条</span>
      <div class="flex items-center gap-1">
        <Button v-for="p in Math.min(table.state.totalPages, 10)" :key="p" @click="table.handlePageChange(p)" :variant="p === table.state.page ? 'default' : 'outline'" size="sm" class="h-8 w-8 p-0">{{ p }}</Button>
      </div>
    </div>

    <!-- 库存调整对话框 -->
    <Dialog :open="showAdjustForm" @update:open="showAdjustForm = $event">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader><DialogTitle>库存调整</DialogTitle></DialogHeader>
        <form @submit.prevent="handleAdjustSave" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>商品 <span class="text-destructive">*</span></Label>
              <Select v-model="adjustForm.productId">
                <SelectTrigger><SelectValue placeholder="请选择商品" /></SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="p in productOptions" :key="p.id" :value="p.id">{{ p.code }} - {{ p.name }}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>仓库 <span class="text-destructive">*</span></Label>
              <Select v-model="adjustForm.warehouseId">
                <SelectTrigger><SelectValue placeholder="请选择仓库" /></SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="w in warehouseOptions" :key="w.id" :value="w.id">{{ w.name }}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>单位 <span class="text-destructive">*</span></Label>
              <Select v-model="adjustForm.unitId">
                <SelectTrigger><SelectValue placeholder="请选择单位" /></SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="u in unitOptions" :key="u.id" :value="u.id">{{ u.shortName || u.name }}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>调整数量 <span class="text-destructive">*</span></Label>
              <Input v-model.number="adjustForm.adjustQty" type="number" step="0.01" required />
              <p class="text-xs text-muted-foreground">正数=入库，负数=出库</p>
            </div>
          </div>
          <div class="space-y-2">
            <Label>调整原因 <span class="text-destructive">*</span></Label>
            <Textarea v-model="adjustForm.reason" rows="2" required />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" @click="showAdjustForm = false">取消</Button>
            <Button type="submit">确认调整</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>
</template>
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTable } from '@/composables'
import { inventoryApi, productApi, warehouseApi } from '@/api'
import { formatCurrency } from '@dream-crm/shared'
import { toast } from 'vue-sonner'
import { Plus, Download } from 'lucide-vue-next'
import { exportToFile, exportColumns } from '@/composables/useExport'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

const keyword = ref('')
const showAdjustForm = ref(false)
const table = useTable({ fetchData: inventoryApi.list })
const summaryData = ref<any>({})

// 下拉选项
const productOptions = ref<any[]>([])
const warehouseOptions = ref<any[]>([])
const unitOptions = ref<any[]>([
  { id: 1, name: '个', shortName: '个' }, { id: 2, name: '箱', shortName: '箱' },
  { id: 3, name: '卷', shortName: '卷' }, { id: 4, name: '件', shortName: '件' },
  { id: 5, name: '吨', shortName: '吨' }, { id: 6, name: '米', shortName: '米' },
  { id: 7, name: '公斤', shortName: '公斤' }, { id: 8, name: '令', shortName: '令' },
  { id: 9, name: '张', shortName: '张' },
])

// 调整表单
const adjustForm = ref({
  productId: '' as any,
  warehouseId: '' as any,
  unitId: '' as any,
  adjustQty: 0,
  reason: '',
})

const summary = computed(() => [
  { label: '商品种类', value: summaryData.value.totalProducts || 0 },
  { label: '库存总量', value: summaryData.value.totalQuantity || 0 },
  { label: '库存总值', value: formatCurrency(summaryData.value.totalCost || 0) },
])

function handleSearch() { table.handleSearch({ keyword: keyword.value }) }

function openAdjustForm() {
  adjustForm.value = { productId: '', warehouseId: '', unitId: '', adjustQty: 0, reason: '' }
  showAdjustForm.value = true
}

function quickAdjust(item: any) {
  adjustForm.value = {
    productId: item.product?.id || item.productId,
    warehouseId: item.warehouse?.id || item.warehouseId,
    unitId: item.product?.defaultUnitId || '',
    adjustQty: 0,
    reason: '',
  }
  showAdjustForm.value = true
}

async function handleAdjustSave() {
  const form = adjustForm.value
  if (!form.productId) { toast.error('请选择商品'); return }
  if (!form.warehouseId) { toast.error('请选择仓库'); return }
  if (!form.unitId) { toast.error('请选择单位'); return }
  if (!form.adjustQty || form.adjustQty === 0) { toast.error('调整数量不能为0'); return }
  if (!form.reason.trim()) { toast.error('请填写调整原因'); return }

  try {
    await inventoryApi.adjust({
      productId: Number(form.productId),
      warehouseId: Number(form.warehouseId),
      unitId: Number(form.unitId),
      adjustQty: Number(form.adjustQty),
      reason: form.reason,
    })
    toast.success('库存调整成功')
    showAdjustForm.value = false
    table.load()
    try { summaryData.value = await inventoryApi.summary() } catch {}
  } catch {
    toast.error('库存调整失败')
  }
}

function handleExport() {
  exportToFile({ filename: '库存列表', columns: exportColumns.inventory, data: table.state.list })
  toast.success('导出成功')
}

onMounted(async () => {
  table.load()
  try { summaryData.value = await inventoryApi.summary() } catch {}
  try {
    const [products, warehouses] = await Promise.all([
      productApi.list({ pageSize: 9999, status: true }),
      warehouseApi.list({ pageSize: 9999 }),
    ])
    productOptions.value = (products as any).list || []
    warehouseOptions.value = (warehouses as any).list || []
    // 收集商品关联的单位
    const unitSet = new Map<number, any>()
    for (const p of productOptions.value) {
      if (p.defaultUnit) unitSet.set(p.defaultUnit.id, p.defaultUnit)
    }
    if (unitSet.size > 0) unitOptions.value = Array.from(unitSet.values())
  } catch {}
})
</script>
