<template>
  <div class="space-y-4">
    <!-- 页面标题与操作栏 -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <h2 class="text-lg font-semibold">销售报表</h2>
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

    <!-- 时间筛选器 -->
    <div class="flex items-center gap-4 rounded-lg border p-4">
      <div class="flex items-center gap-2">
        <Label class="text-sm">日期范围</Label>
        <Popover>
          <PopoverTrigger as-child>
            <Button variant="outline" size="sm" class="w-[240px] justify-start text-left font-normal">
              <CalendarIcon class="mr-2 h-4 w-4" />
              {{ dateRange.start }} ~ {{ dateRange.end }}
            </Button>
          </PopoverTrigger>
          <PopoverContent class="w-auto p-0" align="start">
            <div class="p-4 space-y-2">
              <Label>开始日期</Label>
              <Input v-model="dateRange.start" type="date" class="w-[180px]" />
              <Label>结束日期</Label>
              <Input v-model="dateRange.end" type="date" class="w-[180px]" />
              <Button size="sm" class="w-full" @click="handleDateChange">应用</Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
      <div class="flex items-center gap-2">
        <Label class="text-sm">分组方式</Label>
        <Select v-model="groupBy" @update:model-value="handleGroupChange">
          <SelectTrigger class="w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="product">按商品</SelectItem>
            <SelectItem value="customer">按客户</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>

    <!-- 同比环比指标卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">销售总额</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ formatCurrency(summary.totalAmount || 0) }}</div>
          <div v-if="comparison" class="flex items-center gap-1 text-sm mt-1">
            <span :class="comparison.trend === 'up' ? 'text-success' : comparison.trend === 'down' ? 'text-destructive' : 'text-muted-foreground'">
              <TrendingUp v-if="comparison.trend === 'up'" class="h-4 w-4 inline" />
              <TrendingDown v-else-if="comparison.trend === 'down'" class="h-4 w-4 inline" />
              <Minus v-else class="h-4 w-4 inline" />
            </span>
            <span :class="comparison.trend === 'up' ? 'text-success' : comparison.trend === 'down' ? 'text-destructive' : 'text-muted-foreground'">
              环比 {{ comparison.change.amountChangePercent >= 0 ? '+' : '' }}{{ comparison.change.amountChangePercent }}%
            </span>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">订单数</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ summary.totalOrders || 0 }}</div>
          <div v-if="comparison" class="flex items-center gap-1 text-sm mt-1">
            <span :class="comparison.change.countChangePercent >= 0 ? 'text-success' : 'text-destructive'">
              环比 {{ comparison.change.countChangePercent >= 0 ? '+' : '' }}{{ comparison.change.countChangePercent }}%
            </span>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">客户数</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ summary.totalCustomers || 0 }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">平均订单金额</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">
            {{ formatCurrency(comparison?.currentPeriod?.avgAmount || 0) }}
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- 汇总数据表格 -->
    <div class="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead v-if="groupBy === 'product'">商品</TableHead>
            <TableHead v-if="groupBy === 'product'">规格</TableHead>
            <TableHead v-if="groupBy === 'customer'">客户</TableHead>
            <TableHead v-if="groupBy === 'customer'">客户编码</TableHead>
            <TableHead class="text-right">销售数量</TableHead>
            <TableHead class="text-right">销售金额</TableHead>
            <TableHead class="text-right">税额</TableHead>
            <TableHead class="text-right">单据数</TableHead>
            <TableHead class="w-[80px]">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow
            v-for="item in reportData"
            :key="item.productId || item.customerId"
            class="cursor-pointer hover:bg-muted/50"
            @click="handleRowClick(item)"
          >
            <TableCell v-if="groupBy === 'product'" class="font-medium">
              {{ item.product?.name || '-' }}
            </TableCell>
            <TableCell v-if="groupBy === 'product'">
              {{ item.product?.spec || '-' }}
            </TableCell>
            <TableCell v-if="groupBy === 'customer'" class="font-medium">
              {{ item.customer?.name || '-' }}
            </TableCell>
            <TableCell v-if="groupBy === 'customer'">
              {{ item.customer?.code || '-' }}
            </TableCell>
            <TableCell class="text-right font-mono">
              {{ item.totalQty || 0 }}
            </TableCell>
            <TableCell class="text-right font-mono">
              {{ formatCurrency(item.totalAmount || 0) }}
            </TableCell>
            <TableCell class="text-right font-mono">
              {{ formatCurrency(item.totalTax || 0) }}
            </TableCell>
            <TableCell class="text-right">
              {{ item.billCount || 0 }}
            </TableCell>
            <TableCell>
              <Button variant="ghost" size="sm" @click.stop="handleDrillDown(item)">
                <ZoomIn class="h-4 w-4" />
              </Button>
            </TableCell>
          </TableRow>
          <TableRow v-if="reportData.length === 0">
            <TableCell colspan="8" class="h-24 text-center text-muted-foreground">
              暂无数据
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <!-- 明细数据弹窗 -->
    <Dialog v-model:open="showDetailDialog">
      <DialogContent class="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {{ drillPath.length > 0 ? drillPath[drillPath.length - 1].label : '明细数据' }}
          </DialogTitle>
          <DialogDescription>
            点击行可查看关联单据
          </DialogDescription>
        </DialogHeader>
        <div class="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>单据号</TableHead>
                <TableHead>日期</TableHead>
                <TableHead>商品</TableHead>
                <TableHead class="text-right">数量</TableHead>
                <TableHead class="text-right">金额</TableHead>
                <TableHead>客户</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow
                v-for="item in detailData"
                :key="`${item.billNo}-${item.productId}`"
                class="cursor-pointer hover:bg-muted/50"
                @click="handleShowBill(item)"
              >
                <TableCell class="font-medium">{{ item.billNo }}</TableCell>
                <TableCell>{{ formatDate(item.billDate) }}</TableCell>
                <TableCell>{{ item.productName }}</TableCell>
                <TableCell class="text-right font-mono">{{ item.qty }}</TableCell>
                <TableCell class="text-right font-mono">{{ formatCurrency(item.amount) }}</TableCell>
                <TableCell>{{ item.customerName || '-' }}</TableCell>
              </TableRow>
              <TableRow v-if="detailData.length === 0">
                <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
                  暂无数据
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>

    <!-- 关联单据弹窗 -->
    <Dialog v-model:open="showBillsDialog">
      <DialogContent class="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>关联单据</DialogTitle>
          <DialogDescription>
            相关销售单据列表
          </DialogDescription>
        </DialogHeader>
        <div class="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>单据号</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>日期</TableHead>
                <TableHead class="text-right">金额</TableHead>
                <TableHead>客户</TableHead>
                <TableHead>状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="bill in billsData" :key="bill.id">
                <TableCell class="font-medium">{{ bill.billNo }}</TableCell>
                <TableCell>{{ billTypeMap[bill.billType] || bill.billType }}</TableCell>
                <TableCell>{{ formatDate(bill.billDate) }}</TableCell>
                <TableCell class="text-right font-mono">{{ formatCurrency(bill.finalAmount) }}</TableCell>
                <TableCell>{{ bill.customerName || '-' }}</TableCell>
                <TableCell>
                  <Badge :variant="bill.status === 'APPROVED' ? 'default' : 'secondary'">
                    {{ statusMap[bill.status] || bill.status }}
                  </Badge>
                </TableCell>
              </TableRow>
              <TableRow v-if="billsData.length === 0">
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
            <Label>包含同比环比分析</Label>
            <Switch v-model:checked="pdfOptions.includeComparison" />
          </div>
          <div class="space-y-2">
            <Label>包含明细数据</Label>
            <Switch v-model:checked="pdfOptions.includeDetail" />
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
import { ref, reactive, onMounted } from 'vue'
import { reportApi } from '@/api'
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Download,
  FileText,
  CalendarIcon,
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronRight,
  ZoomIn,
} from 'lucide-vue-next'
import { exportToFile } from '@/composables/useExport'
import { toast } from 'vue-sonner'

// 状态定义
const reportData = ref<any[]>([])
const summary = ref<any>({})
const comparison = ref<any>(null)
const detailData = ref<any[]>([])
const billsData = ref<any[]>([])
const drillPath = ref<Array<{ label: string; data: any }>>([])
const groupBy = ref('product')
const showDetailDialog = ref(false)
const showBillsDialog = ref(false)
const showPdfExport = ref(false)

const dateRange = reactive({
  start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
  end: new Date().toISOString().split('T')[0],
})

const pdfOptions = reactive({
  includeComparison: true,
  includeDetail: false,
})

// 状态映射
const statusMap: Record<string, string> = {
  DRAFT: '草稿',
  SUBMITTED: '已提交',
  APPROVED: '已审核',
  COMPLETED: '已完成',
  CANCELLED: '已作废',
}

const billTypeMap: Record<string, string> = {
  DELIVERY: '送货单',
  SALES_ORDER: '销售订单',
  QUOTATION: '报价单',
}

// 当前钻取的筛选条件
const currentDrillFilter = ref<any>(null)

// 加载报表数据
async function loadReportData() {
  try {
    const data = await reportApi.sales({
      startDate: dateRange.start,
      endDate: dateRange.end,
      groupBy: groupBy.value,
    })
    reportData.value = Array.isArray(data) ? data : data?.list || []
    summary.value = data?.summary || {}

    // 计算汇总数据
    if (Array.isArray(data)) {
      const totalAmount = data.reduce((sum: number, item: any) => sum + Number(item.totalAmount || 0), 0)
      const totalOrders = data.reduce((sum: number, item: any) => sum + (item.billCount || 0), 0)
      summary.value = {
        totalAmount,
        totalOrders,
        totalCustomers: new Set(data.map((d: any) => d.customerId).filter(Boolean)).size,
      }
    }
  } catch {
    toast.error('加载报表失败')
  }
}

// 加载同比环比数据
async function loadComparisonData() {
  try {
    const data = await reportApi.getMonthOverMonth({
      reportType: 'sales',
      startDate: dateRange.start,
      endDate: dateRange.end,
    })
    comparison.value = data
  } catch {
    // 同比环比数据加载失败时静默处理
  }
}

// 日期变化处理
function handleDateChange() {
  loadReportData()
  loadComparisonData()
}

// 分组方式变化处理
function handleGroupChange() {
  loadReportData()
}

// 行点击 - 显示明细
async function handleRowClick(item: any) {
  currentDrillFilter.value = {
    productId: item.productId,
    customerId: item.customerId,
  }

  const label = groupBy.value === 'product'
    ? item.product?.name || '商品明细'
    : item.customer?.name || '客户明细'

  drillPath.value = [{ label, data: item }]
  await handleDrillDown(item)
}

// 钻取明细
async function handleDrillDown(item: any) {
  try {
    const params: any = {
      reportType: 'sales',
      drillLevel: 'detail',
      startDate: dateRange.start,
      endDate: dateRange.end,
    }

    if (groupBy.value === 'product') {
      params.productId = item.productId || item.product?.id
    } else {
      params.customerId = item.customerId || item.customer?.id
    }

    const data = await reportApi.getDetail(params)
    detailData.value = Array.isArray(data) ? data : []
    showDetailDialog.value = true
  } catch {
    toast.error('加载明细数据失败')
  }
}

// 显示单据
async function handleShowBill(item: any) {
  try {
    const params: any = {
      reportType: 'sales',
      drillLevel: 'bill',
      startDate: dateRange.start,
      endDate: dateRange.end,
    }

    if (item.productId) {
      params.productId = item.productId
    }
    if (item.customerId) {
      params.customerId = item.customerId
    }

    const data = await reportApi.getBills(params)
    billsData.value = Array.isArray(data) ? data : []
    showDetailDialog.value = false
    showBillsDialog.value = true
  } catch {
    toast.error('加载单据数据失败')
  }
}

// 钻取返回
function handleDrillBack(index: number) {
  if (index === 0) {
    drillPath.value = []
    currentDrillFilter.value = null
    showDetailDialog.value = false
    showBillsDialog.value = false
  }
}

// 导出 Excel
function handleExport() {
  const columns = groupBy.value === 'product'
    ? [
        { key: 'product.name', header: '商品名称' },
        { key: 'product.code', header: '商品编码' },
        { key: 'product.spec', header: '规格' },
        { key: 'totalQty', header: '销售数量' },
        { key: 'totalAmount', header: '销售金额' },
        { key: 'totalTax', header: '税额' },
        { key: 'billCount', header: '单据数' },
      ]
    : [
        { key: 'customer.name', header: '客户名称' },
        { key: 'customer.code', header: '客户编码' },
        { key: 'totalAmount', header: '销售金额' },
        { key: 'totalTax', header: '税额' },
        { key: 'billCount', header: '单据数' },
      ]

  exportToFile({
    filename: `销售报表_${dateRange.start}_${dateRange.end}`,
    columns,
    data: reportData.value,
  })
  toast.success('导出成功')
}

// 导出 PDF
async function handlePdfExport() {
  try {
    await reportApi.exportPdf({
      reportType: 'sales',
      startDate: dateRange.start,
      endDate: dateRange.end,
      groupBy: groupBy.value,
    })

    // 创建新窗口打印
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>销售报表</title>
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
          <h1>销售报表</h1>
          <p style="text-align: center; color: #666;">${dateRange.start} ~ ${dateRange.end}</p>
          <script>
            window.onload = function() { window.print(); }
          <\/script>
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
  loadReportData()
  loadComparisonData()
})
</script>
