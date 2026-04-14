<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Input v-model="keyword" placeholder="搜索单据号/经手人" class="w-64" @keyup.enter="handleSearch" />
        <Select v-model="statusFilter" @update:model-value="handleSearch">
          <SelectTrigger class="w-32"><SelectValue placeholder="全部状态" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">全部状态</SelectItem>
            <SelectItem value="DRAFT">草稿</SelectItem>
            <SelectItem value="SUBMITTED">已提交</SelectItem>
            <SelectItem value="APPROVED">已审核</SelectItem>
            <SelectItem value="REVERSED">已红冲</SelectItem>
            <SelectItem value="CANCELLED">已作废</SelectItem>
          </SelectContent>
        </Select>
        <Button @click="handleSearch" size="sm">搜索</Button>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="handleExport"><Download class="mr-2 h-4 w-4" />导出</Button>
        <Button as-child><router-link :to="createRoute"><Plus class="mr-2 h-4 w-4" />新建{{ billLabel }}</router-link></Button>
      </div>
    </div>

    <div class="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>单据号</TableHead><TableHead>日期</TableHead>
            <TableHead>{{ partyLabel }}</TableHead><TableHead>仓库</TableHead>
            <TableHead class="text-right">金额</TableHead><TableHead class="text-center">状态</TableHead>
            <TableHead>操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-mono text-primary">{{ item.billNo }}</TableCell>
            <TableCell>{{ formatDate(item.billDate) }}</TableCell>
            <TableCell>{{ item.customer?.name || item.supplier?.name || '-' }}</TableCell>
            <TableCell>{{ item.warehouse?.name || '-' }}</TableCell>
            <TableCell class="text-right font-mono">{{ formatCurrency(item.finalAmount) }}</TableCell>
            <TableCell class="text-center">
              <Badge :variant="statusVariant(item.status)">{{ statusLabel(item.status) }}</Badge>
            </TableCell>
            <TableCell>
              <div class="flex items-center gap-1">
                <Button variant="ghost" size="sm" @click="router.push(`${editRoute}/${item.id}/edit`)">查看</Button>
                <Button variant="ghost" size="sm" @click="handlePrint(item)"><Printer class="h-3.5 w-3.5 mr-1" />打印</Button>
                <Button variant="ghost" size="sm" class="text-success" v-if="item.status === 'DRAFT'" @click="handleSubmit(item)">提交</Button>
                <Button variant="ghost" size="sm" class="text-success" v-if="item.status === 'SUBMITTED'" @click="handleApprove(item)">审核</Button>
                <Button variant="ghost" size="sm" class="text-orange-600" v-if="['APPROVED', 'COMPLETED'].includes(item.status)" @click="handleReverse(item)">红冲</Button>
                <Button variant="ghost" size="sm" class="text-destructive" v-if="['DRAFT', 'SUBMITTED'].includes(item.status)" @click="handleCancel(item)">作废</Button>
              </div>
            </TableCell>
          </TableRow>
          <TableRow v-if="!table.state.loading && table.state.list.length === 0">
            <TableCell colspan="7" class="h-24 text-center text-muted-foreground">暂无数据</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <DataPagination :total="table.state.total" :page="table.state.page"
      :total-pages="table.state.totalPages" @page-change="table.handlePageChange" />

    <AlertDialog :open="actionDialogOpen" @update:open="actionDialogOpen = $event">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{{ actionTitle }}</AlertDialogTitle>
          <AlertDialogDescription>{{ actionDesc }}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>取消</AlertDialogCancel>
          <AlertDialogAction @click="confirmAction">{{ actionBtnText }}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>

    <BillPrintDialog
      :open="printDialogOpen"
      :bill-id="printBillId"
      :bill-label="billLabel"
      :party-label="partyLabel"
      @update:open="printDialogOpen = $event"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTable } from '@/composables'
import { billApi } from '@/api'
import { formatDate, formatCurrency } from '@dream-crm/shared'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Plus, Printer, Download } from 'lucide-vue-next'
import DataPagination from '@/components/common/DataPagination.vue'
import BillPrintDialog from '@/components/bill/BillPrintDialog.vue'
import { exportToFile, exportColumns } from '@/composables/useExport'

const billType = 'DELIVERY'
const billLabel = '送货单'
const partyLabel = '客户'
const createRoute = '/bills/delivery/create'
const editRoute = '/bills/delivery'

const router = useRouter()
const keyword = ref('')
const statusFilter = ref('ALL')
const table = useTable({ fetchData: (p: any) => billApi.list({ ...p, billType }) })

const statusLabels: Record<string, string> = { DRAFT: '草稿', SUBMITTED: '已提交', APPROVED: '已审核', COMPLETED: '已完成', CANCELLED: '已作废', REVERSED: '已红冲' }
const statusLabel = (s: string) => statusLabels[s] || s
const statusVariant = (s: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = { DRAFT: 'secondary', SUBMITTED: 'outline', APPROVED: 'default', CANCELLED: 'destructive', REVERSED: 'destructive' }
  return map[s] || 'secondary'
}

// 操作确认对话框
const actionDialogOpen = ref(false)
const actionTitle = ref('')
const actionDesc = ref('')
const actionBtnText = ref('')
const pendingAction = ref<(() => Promise<void>) | null>(null)

// 打印对话框
const printDialogOpen = ref(false)
const printBillId = ref<number | null>(null)

function handleSearch() { table.handleSearch({ keyword: keyword.value, status: statusFilter.value === 'ALL' ? undefined : statusFilter.value }) }

function handlePrint(item: any) {
  printBillId.value = item.id
  printDialogOpen.value = true
}

function handleSubmit(item: any) {
  actionTitle.value = '确认提交'
  actionDesc.value = `确定提交单据 ${item.billNo}？`
  actionBtnText.value = '提交'
  pendingAction.value = async () => { await billApi.submit(item.id); toast.success('提交成功'); table.load() }
  actionDialogOpen.value = true
}

function handleApprove(item: any) {
  actionTitle.value = '确认审核'
  actionDesc.value = `确定审核单据 ${item.billNo}？审核后将自动更新库存。`
  actionBtnText.value = '审核'
  pendingAction.value = async () => { await billApi.approve(item.id); toast.success('审核成功'); table.load() }
  actionDialogOpen.value = true
}

function handleCancel(item: any) {
  actionTitle.value = '确认作废'
  actionDesc.value = `确定作废单据 ${item.billNo}？此操作不可撤销。`
  actionBtnText.value = '作废'
  pendingAction.value = async () => { await billApi.cancel(item.id, '作废'); toast.success('已作废'); table.load() }
  actionDialogOpen.value = true
}

function handleReverse(item: any) {
  actionTitle.value = '确认红冲'
  actionDesc.value = `确定红冲单据 ${item.billNo}？将生成冲销单据并反向调整库存，此操作不可撤销。`
  actionBtnText.value = '红冲'
  pendingAction.value = async () => { await billApi.reverse(item.id); toast.success('红冲成功'); table.load() }
  actionDialogOpen.value = true
}

async function confirmAction() {
  if (pendingAction.value) {
    try { await pendingAction.value() } catch { toast.error('操作失败') }
    pendingAction.value = null
  }
  actionDialogOpen.value = false
}

function handleExport() {
  exportToFile({
    filename: `${billLabel}列表`,
    columns: exportColumns.bill,
    data: table.state.list,
  })
  toast.success('导出成功')
}

onMounted(() => table.load())
</script>
