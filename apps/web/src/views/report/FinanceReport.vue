<template>
  <div class="space-y-4">
    <!-- 页面标题与操作栏 -->
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">财务报表</h2>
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
    </div>

    <!-- 同比环比指标卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">应收总额</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ formatCurrency(totals.receivable) }}</div>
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
          <CardTitle class="text-sm font-medium text-muted-foreground">已收金额</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ formatCurrency(totals.received) }}</div>
          <div class="text-sm text-muted-foreground mt-1">
            收款率 {{ receivableRate }}%
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">应付总额</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ formatCurrency(totals.payable) }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">已付金额</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ formatCurrency(totals.paid) }}</div>
          <div class="text-sm text-muted-foreground mt-1">
            付款率 {{ payableRate }}%
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Tab 切换 -->
    <Tabs v-model="activeTab" class="w-full">
      <TabsList>
        <TabsTrigger value="receivable">应收账款</TabsTrigger>
        <TabsTrigger value="payable">应付账款</TabsTrigger>
        <TabsTrigger value="payment">收付款汇总</TabsTrigger>
      </TabsList>

      <!-- 应收账款 -->
      <TabsContent value="receivable">
        <div class="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>客户编码</TableHead>
                <TableHead>客户名称</TableHead>
                <TableHead class="text-right">应收金额</TableHead>
                <TableHead class="text-right">已收金额</TableHead>
                <TableHead class="text-right">未结金额</TableHead>
                <TableHead class="w-[80px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow
                v-for="item in receivableData"
                :key="item.customerId"
                class="cursor-pointer hover:bg-muted/50"
              >
                <TableCell>{{ item.customer?.code || '-' }}</TableCell>
                <TableCell class="font-medium">{{ item.customer?.name || '-' }}</TableCell>
                <TableCell class="text-right font-mono">{{ formatCurrency(item.totalAmount) }}</TableCell>
                <TableCell class="text-right font-mono">{{ formatCurrency(item.paidAmount) }}</TableCell>
                <TableCell class="text-right font-mono" :class="item.unsettled > 0 ? 'text-destructive' : ''">
                  {{ formatCurrency(item.unsettled) }}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm" @click="handleDrillDownReceivable(item)">
                    <ZoomIn class="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow v-if="receivableData.length === 0">
                <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
                  暂无数据
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </TabsContent>

      <!-- 应付账款 -->
      <TabsContent value="payable">
        <div class="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>供应商编码</TableHead>
                <TableHead>供应商名称</TableHead>
                <TableHead class="text-right">应付金额</TableHead>
                <TableHead class="text-right">已付金额</TableHead>
                <TableHead class="text-right">未结金额</TableHead>
                <TableHead class="w-[80px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow
                v-for="item in payableData"
                :key="item.supplierId"
                class="cursor-pointer hover:bg-muted/50"
              >
                <TableCell>{{ item.supplier?.code || '-' }}</TableCell>
                <TableCell class="font-medium">{{ item.supplier?.name || '-' }}</TableCell>
                <TableCell class="text-right font-mono">{{ formatCurrency(item.totalAmount) }}</TableCell>
                <TableCell class="text-right font-mono">{{ formatCurrency(item.paidAmount) }}</TableCell>
                <TableCell class="text-right font-mono" :class="item.unsettled > 0 ? 'text-destructive' : ''">
                  {{ formatCurrency(item.unsettled) }}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm" @click="handleDrillDownPayable(item)">
                    <ZoomIn class="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow v-if="payableData.length === 0">
                <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
                  暂无数据
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </TabsContent>

      <!-- 收付款汇总 -->
      <TabsContent value="payment">
        <div class="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>类型</TableHead>
                <TableHead class="text-right">金额</TableHead>
                <TableHead class="text-right">笔数</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="item in paymentSummary" :key="item.type">
                <TableCell class="font-medium">
                  <Badge :variant="item.type === 'PAYMENT_IN' ? 'default' : 'secondary'">
                    {{ item.type === 'PAYMENT_IN' ? '收款' : '付款' }}
                  </Badge>
                </TableCell>
                <TableCell class="text-right font-mono">{{ formatCurrency(item.totalAmount) }}</TableCell>
                <TableCell class="text-right">{{ item.count }}</TableCell>
              </TableRow>
              <TableRow v-if="paymentSummary.length === 0">
                <TableCell colspan="3" class="h-24 text-center text-muted-foreground">
                  暂无数据
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </TabsContent>
    </Tabs>

    <!-- 明细弹窗 -->
    <Dialog v-model:open="showDetailDialog">
      <DialogContent class="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ detailTitle }}</DialogTitle>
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
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="item in detailData" :key="`${item.billNo}-${item.productId}`">
                <TableCell class="font-medium">{{ item.billNo }}</TableCell>
                <TableCell>{{ formatDate(item.billDate) }}</TableCell>
                <TableCell>{{ item.productName }}</TableCell>
                <TableCell class="text-right font-mono">{{ item.qty }}</TableCell>
                <TableCell class="text-right font-mono">{{ formatCurrency(item.amount) }}</TableCell>
              </TableRow>
              <TableRow v-if="detailData.length === 0">
                <TableCell colspan="5" class="h-24 text-center text-muted-foreground">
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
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
  ZoomIn,
} from 'lucide-vue-next'
import { exportToFile } from '@/composables/useExport'
import { toast } from 'vue-sonner'

// 状态定义
const activeTab = ref('receivable')
const reportData = ref<any>({})
const comparison = ref<any>(null)
const detailData = ref<any[]>([])
const showDetailDialog = ref(false)
const showPdfExport = ref(false)
const detailTitle = ref('明细数据')

const dateRange = reactive({
  start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
  end: new Date().toISOString().split('T')[0],
})

const pdfOptions = reactive({
  includeComparison: true,
})

// 计算属性
const receivableData = computed(() => {
  const list = reportData.value?.receivable || []
  return list.map((item: any) => ({
    ...item,
    customer: item.customer,
  }))
})

const payableData = computed(() => {
  const list = reportData.value?.payable || []
  return list.map((item: any) => ({
    ...item,
    supplier: item.supplier,
  }))
})

const paymentSummary = computed(() => reportData.value?.paymentSummary || [])

const totals = computed(() => {
  const receivableList = receivableData.value || []
  const payableList = payableData.value || []
  return {
    receivable: receivableList.reduce((sum: number, item: any) => sum + Number(item.totalAmount || 0), 0),
    received: receivableList.reduce((sum: number, item: any) => sum + Number(item.paidAmount || 0), 0),
    payable: payableList.reduce((sum: number, item: any) => sum + Number(item.totalAmount || 0), 0),
    paid: payableList.reduce((sum: number, item: any) => sum + Number(item.paidAmount || 0), 0),
  }
})

const receivableRate = computed(() => {
  if (totals.value.receivable === 0) return 0
  return ((totals.value.received / totals.value.receivable) * 100).toFixed(1)
})

const payableRate = computed(() => {
  if (totals.value.payable === 0) return 0
  return ((totals.value.paid / totals.value.payable) * 100).toFixed(1)
})

// 加载报表数据
async function loadReportData() {
  try {
    const data = await reportApi.finance({
      startDate: dateRange.start,
      endDate: dateRange.end,
    })
    reportData.value = data || {}
  } catch {
    toast.error('加载报表失败')
  }
}

// 加载同比环比数据
async function loadComparisonData() {
  try {
    const data = await reportApi.getMonthOverMonth({
      reportType: 'finance',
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

// 钻取应收明细
async function handleDrillDownReceivable(item: any) {
  try {
    detailTitle.value = `${item.customer?.name || '客户'} - 应收明细`
    const data = await reportApi.getDetail({
      reportType: 'sales',
      drillLevel: 'detail',
      customerId: item.customerId,
      startDate: dateRange.start,
      endDate: dateRange.end,
    })
    detailData.value = Array.isArray(data) ? data : []
    showDetailDialog.value = true
  } catch {
    toast.error('加载明细数据失败')
  }
}

// 钻取应付明细
async function handleDrillDownPayable(item: any) {
  try {
    detailTitle.value = `${item.supplier?.name || '供应商'} - 应付明细`
    const data = await reportApi.getDetail({
      reportType: 'purchase',
      drillLevel: 'detail',
      supplierId: item.supplierId,
      startDate: dateRange.start,
      endDate: dateRange.end,
    })
    detailData.value = Array.isArray(data) ? data : []
    showDetailDialog.value = true
  } catch {
    toast.error('加载明细数据失败')
  }
}

// 导出 Excel
function handleExport() {
  const exportData = [
    { label: '应收总额', value: totals.value.receivable },
    { label: '已收金额', value: totals.value.received },
    { label: '应收未结', value: totals.value.receivable - totals.value.received },
    { label: '应付总额', value: totals.value.payable },
    { label: '已付金额', value: totals.value.paid },
    { label: '应付未结', value: totals.value.payable - totals.value.paid },
  ]

  exportToFile({
    filename: `财务报表_${dateRange.start}_${dateRange.end}`,
    columns: [
      { key: 'label', header: '项目' },
      { key: 'value', header: '金额' },
    ],
    data: exportData,
  })
  toast.success('导出成功')
}

// 导出 PDF
async function handlePdfExport() {
  try {
    await reportApi.exportPdf({
      reportType: 'finance',
      startDate: dateRange.start,
      endDate: dateRange.end,
    })

    // 创建打印窗口
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>财务报表</title>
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
          <h1>财务报表</h1>
          <p style="text-align: center; color: #666;">${dateRange.start} ~ ${dateRange.end}</p>
          <table>
            <tr><th>项目</th><th>金额</th></tr>
            <tr><td>应收总额</td><td class="number">${formatCurrency(totals.value.receivable)}</td></tr>
            <tr><td>已收金额</td><td class="number">${formatCurrency(totals.value.received)}</td></tr>
            <tr><td>应收未结</td><td class="number">${formatCurrency(totals.value.receivable - totals.value.received)}</td></tr>
            <tr><td>应付总额</td><td class="number">${formatCurrency(totals.value.payable)}</td></tr>
            <tr><td>已付金额</td><td class="number">${formatCurrency(totals.value.paid)}</td></tr>
            <tr><td>应付未结</td><td class="number">${formatCurrency(totals.value.payable - totals.value.paid)}</td></tr>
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
  loadReportData()
  loadComparisonData()
})
</script>
