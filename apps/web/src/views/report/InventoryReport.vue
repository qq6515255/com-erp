<template>
  <div class="space-y-4">
    <!-- 页面标题与操作栏 -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <h2 class="text-lg font-semibold">库存报表</h2>
        <!-- 面包屑导航 -->
        <div v-if="drillPath.length > 0" class="flex items-center gap-1 text-sm text-muted-foreground">
          <ChevronRight class="h-4 w-4" />
          <span v-for="(path, index) in drillPath" :key="index">
            <Button
              variant="link"
              class="h-auto p-0 text-sm"
              @click="handleDrillBack(index)"
            >
              {{ path.label }}
            </Button>
            <ChevronRight v-if="index < drillPath.length - 1" class="h-4 w-4 inline" />
          </span>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="showPdfExport = true">
          <FileText class="mr-2 h-4 w-4" />导出PDF
        </Button>
        <Button variant="outline" size="sm" @click="handleExport">
          <Download class="mr-2 h-4 w-4" />导出Excel
        </Button>
      </div>
    </div>

    <!-- 筛选器 -->
    <div class="flex items-center gap-4 rounded-lg border p-4">
      <div class="flex items-center gap-2">
        <Label class="text-sm">仓库</Label>
        <Select v-model="selectedWarehouse" @update:model-value="handleFilterChange">
          <SelectTrigger class="w-[180px]">
            <SelectValue placeholder="全部仓库" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">全部仓库</SelectItem>
            <SelectItem v-for="wh in warehouses" :key="wh.id" :value="String(wh.id)">
              {{ wh.name }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>

    <!-- 汇总指标卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">库存品种数</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ summary.productCount }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">库存总价值</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ formatCurrency(summary.totalValue) }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">低库存品种</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-destructive">{{ summary.lowStockCount }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">零库存品种</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-muted-foreground">{{ summary.zeroStockCount }}</div>
        </CardContent>
      </Card>
    </div>

    <!-- 库存数据表格 -->
    <div class="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>商品编码</TableHead>
            <TableHead>商品名称</TableHead>
            <TableHead>规格</TableHead>
            <TableHead>仓库</TableHead>
            <TableHead class="text-right">数量</TableHead>
            <TableHead class="text-right">单位成本</TableHead>
            <TableHead class="text-right">总价值</TableHead>
            <TableHead class="text-right">可用数量</TableHead>
            <TableHead>状态</TableHead>
            <TableHead class="w-[80px]">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow
            v-for="item in reportData"
            :key="`${item.productId}-${item.warehouse?.id}`"
            class="cursor-pointer hover:bg-muted/50"
            @click="handleRowClick(item)"
          >
            <TableCell class="font-mono">{{ item.product?.code || '-' }}</TableCell>
            <TableCell class="font-medium">{{ item.product?.name || '-' }}</TableCell>
            <TableCell>{{ item.product?.spec || '-' }}</TableCell>
            <TableCell>{{ item.warehouse?.name || '-' }}</TableCell>
            <TableCell class="text-right font-mono" :class="item.qty <= 0 ? 'text-muted-foreground' : ''">
              {{ item.qty }}
            </TableCell>
            <TableCell class="text-right font-mono">{{ formatCurrency(item.costPrice) }}</TableCell>
            <TableCell class="text-right font-mono">{{ formatCurrency(item.totalCost) }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.availableQty }}</TableCell>
            <TableCell>
              <Badge v-if="item.isLowStock" variant="destructive">低库存</Badge>
              <Badge v-else-if="item.qty <= 0" variant="secondary">零库存</Badge>
              <Badge v-else variant="default">正常</Badge>
            </TableCell>
            <TableCell>
              <Button variant="ghost" size="sm" @click.stop="handleDrillDown(item)">
                <ZoomIn class="h-4 w-4" />
              </Button>
            </TableCell>
          </TableRow>
          <TableRow v-if="reportData.length === 0">
            <TableCell colspan="10" class="h-24 text-center text-muted-foreground">
              暂无数据
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <!-- 库存流水弹窗 -->
    <Dialog v-model:open="showDetailDialog">
      <DialogContent class="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {{ drillPath.length > 0 ? drillPath[drillPath.length - 1].label : '库存明细' }}
          </DialogTitle>
          <DialogDescription>
            相关库存出入记录
          </DialogDescription>
        </DialogHeader>
        <div class="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>单据号</TableHead>
                <TableHead>日期</TableHead>
                <TableHead>类型</TableHead>
                <TableHead class="text-right">数量</TableHead>
                <TableHead class="text-right">单价</TableHead>
                <TableHead class="text-right">金额</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="item in transactionData" :key="item.id">
                <TableCell class="font-medium">{{ item.billNo || '-' }}</TableCell>
                <TableCell>{{ formatDate(item.createdAt) }}</TableCell>
                <TableCell>
                  <Badge :variant="item.ioType.includes('IN') ? 'default' : 'secondary'">
                    {{ ioTypeMap[item.ioType] || item.ioType }}
                  </Badge>
                </TableCell>
                <TableCell class="text-right font-mono" :class="Number(item.quantity) > 0 ? 'text-success' : 'text-destructive'">
                  {{ Number(item.quantity) > 0 ? '+' : '' }}{{ item.quantity }}
                </TableCell>
                <TableCell class="text-right font-mono">{{ formatCurrency(item.unitPrice) }}</TableCell>
                <TableCell class="text-right font-mono">{{ formatCurrency(item.totalAmount) }}</TableCell>
              </TableRow>
              <TableRow v-if="transactionData.length === 0">
                <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
                  暂无数据
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>

    <!-- PDF 导出弹窗 -->
    <Dialog v-model:open="showPdfExport">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>导出PDF报表</DialogTitle>
          <DialogDescription>
            选择导出选项
          </DialogDescription>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>仅导出低库存商品</Label>
            <Switch v-model:checked="pdfOptions.onlyLowStock" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="showPdfExport = false">取消</Button>
          <Button @click="handlePdfExport">确认导出</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { reportApi, warehouseApi, inventoryApi } from '@/api'
import { formatCurrency } from '@dream-crm/shared'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Download,
  FileText,
  ChevronRight,
  ZoomIn,
} from 'lucide-vue-next'
import { exportToFile } from '@/composables/useExport'
import { toast } from 'vue-sonner'

// 状态定义
const reportData = ref<any[]>([])
const warehouses = ref<any[]>([])
const transactionData = ref<any[]>([])
const drillPath = ref<Array<{ label: string; data: any }>>([])
const selectedWarehouse = ref('ALL')
const showDetailDialog = ref(false)
const showPdfExport = ref(false)

const pdfOptions = reactive({
  onlyLowStock: false,
})

// 出入库类型映射
const ioTypeMap: Record<string, string> = {
  DELIVERY_OUT: '销售出库',
  PURCHASE_IN: '采购入库',
  STOCK_IN: '其他入库',
  STOCK_OUT: '其他出库',
  SALES_RETURN_IN: '销退入库',
  PURCHASE_RETURN_OUT: '采退出库',
  STOCK_SURPLUS_IN: '盘盈入库',
  STOCK_LOSS_OUT: '盘亏出库',
  ASSEMBLY_IN: '组装入库',
  ASSEMBLY_OUT: '组装出库',
}

// 汇总数据
const summary = computed(() => {
  const data = reportData.value
  return {
    productCount: data.length,
    totalValue: data.reduce((sum, item) => sum + Number(item.totalCost || 0), 0),
    lowStockCount: data.filter(item => item.isLowStock).length,
    zeroStockCount: data.filter(item => item.qty <= 0).length,
  }
})

// 加载仓库列表
async function loadWarehouses() {
  try {
    const data = await warehouseApi.list()
    warehouses.value = Array.isArray(data) ? data : data?.list || []
  } catch {
    // 加载仓库列表失败时静默处理
  }
}

// 加载报表数据
async function loadReportData() {
  try {
    const params: any = {}
    if (selectedWarehouse.value && selectedWarehouse.value !== 'ALL') {
      params.warehouseId = Number(selectedWarehouse.value)
    }

    const data = await reportApi.inventory(params)
    reportData.value = Array.isArray(data) ? data : data?.list || []
  } catch {
    toast.error('加载报表失败')
  }
}

// 筛选变化
function handleFilterChange() {
  loadReportData()
}

// 行点击
function handleRowClick(item: any) {
  const label = item.product?.name || '商品明细'
  drillPath.value = [{ label, data: item }]
  handleDrillDown(item)
}

// 钻取明细
async function handleDrillDown(item: any) {
  try {
    const params: any = {
      productId: item.productId,
    }
    if (item.warehouse?.id || item.warehouseId) {
      params.warehouseId = item.warehouse?.id || item.warehouseId
    }

    const data = await inventoryApi.transactions(params)
    transactionData.value = Array.isArray(data) ? data : data?.list || []
    showDetailDialog.value = true
  } catch {
    toast.error('加载库存流水失败')
  }
}

// 钻取返回
function handleDrillBack(index: number) {
  if (index === 0) {
    drillPath.value = []
    showDetailDialog.value = false
  }
}

// 导出 Excel
function handleExport() {
  const dataToExport = pdfOptions.onlyLowStock
    ? reportData.value.filter(item => item.isLowStock)
    : reportData.value

  exportToFile({
    filename: '库存报表',
    columns: [
      { key: 'product.code', header: '商品编码' },
      { key: 'product.name', header: '商品名称' },
      { key: 'product.spec', header: '规格' },
      { key: 'warehouse.name', header: '仓库' },
      { key: 'qty', header: '数量' },
      { key: 'costPrice', header: '成本价' },
      { key: 'totalCost', header: '总价值' },
      { key: 'availableQty', header: '可用数量' },
    ],
    data: dataToExport,
  })
  toast.success('导出成功')
}

// 导出 PDF
async function handlePdfExport() {
  try {
    const dataToExport = pdfOptions.onlyLowStock
      ? reportData.value.filter(item => item.isLowStock)
      : reportData.value

    await reportApi.exportPdf({
      reportType: 'inventory',
      warehouseId: selectedWarehouse.value ? Number(selectedWarehouse.value) : undefined,
    })

    // 创建打印窗口
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      let tableRows = ''
      for (const item of dataToExport) {
        tableRows += `
          <tr>
            <td>${item.product?.code || '-'}</td>
            <td>${item.product?.name || '-'}</td>
            <td>${item.warehouse?.name || '-'}</td>
            <td class="number">${item.qty}</td>
            <td class="number">${formatCurrency(item.costPrice)}</td>
            <td class="number">${formatCurrency(item.totalCost)}</td>
          </tr>
        `
      }

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>库存报表</title>
          <style>
            body { font-family: 'Microsoft YaHei', sans-serif; padding: 20px; }
            h1 { text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f5f5f5; }
            .number { text-align: right; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          <h1>库存报表</h1>
          <p style="text-align: center; color: #666;">库存品种数: ${summary.value.productCount} | 总价值: ${formatCurrency(summary.value.totalValue)}</p>
          <table>
            <tr><th>商品编码</th><th>商品名称</th><th>仓库</th><th>数量</th><th>成本价</th><th>总价值</th></tr>
            ${tableRows}
          </table>
          <script>window.onload = function() { window.print(); }<\/script>
        </body>
        </html>
      `)
      printWindow.document.close()
    }

    showPdfExport.value = false
    toast.success('PDF 导出成功')
  } catch {
    toast.error('PDF 导出失败')
  }
}

// 日期格式化
function formatDate(date: string | Date): string {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// 初始化
onMounted(() => {
  loadWarehouses()
  loadReportData()
})
</script>
