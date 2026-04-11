<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <Input v-model="keyword" placeholder="搜索付款单号" class="w-64" @keyup.enter="handleSearch" />
      <Button @click="handleSearch" size="sm">搜索</Button>
      <div class="ml-auto flex items-center gap-2">
        <Button variant="outline" size="sm" @click="handleExport"><Download class="mr-2 h-4 w-4" />导出</Button>
        <Button @click="showForm = true; resetForm()"><Plus class="mr-2 h-4 w-4" />新建收付款</Button>
      </div>
    </div>
    <div class="rounded-lg border">
      <Table>
        <TableHeader><TableRow><TableHead>单号</TableHead><TableHead>类型</TableHead><TableHead>往来单位</TableHead><TableHead class="text-right">金额</TableHead><TableHead class="text-center">状态</TableHead><TableHead>操作</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-mono text-primary">{{ item.paymentNo }}</TableCell>
            <TableCell><Badge variant="outline">{{ item.paymentType === 'PAYMENT_IN' ? '收款' : '付款' }}</Badge></TableCell>
            <TableCell>{{ item.customer?.name || item.supplier?.name || '-' }}</TableCell>
            <TableCell class="text-right font-mono">{{ formatCurrency(item.totalAmount) }}</TableCell>
            <TableCell class="text-center"><Badge :variant="item.status === 'CONFIRMED' ? 'default' : item.status === 'CANCELLED' ? 'destructive' : 'secondary'">{{ statusLabel(item.status) }}</Badge></TableCell>
            <TableCell>
              <div class="flex items-center gap-1">
                <Button variant="ghost" size="sm" v-if="item.status === 'DRAFT'" @click="handleConfirm(item)">确认</Button>
                <Button variant="ghost" size="sm" class="text-destructive" v-if="['DRAFT', 'CONFIRMED'].includes(item.status)" @click="handleCancelPayment(item)">作废</Button>
              </div>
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
    <Dialog :open="showForm" @update:open="showForm = $event">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader><DialogTitle>新建收付款</DialogTitle></DialogHeader>
        <form @submit.prevent="handleSave" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2"><Label>类型 <span class="text-destructive">*</span></Label><Select v-model="form.paymentType"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="PAYMENT_IN">收款</SelectItem><SelectItem value="PAYMENT_OUT">付款</SelectItem></SelectContent></Select></div>
            <div class="space-y-2"><Label>单据日期 <span class="text-destructive">*</span></Label><Input v-model="form.billDate" type="date" required /></div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2"><Label>金额 <span class="text-destructive">*</span></Label><Input v-model.number="form.totalAmount" type="number" step="0.01" required /></div>
            <div class="space-y-2"><Label>付款方式</Label><Select v-model="form.paymentMode"><SelectTrigger><SelectValue placeholder="请选择" /></SelectTrigger><SelectContent><SelectItem value="CASH">现金</SelectItem><SelectItem value="TRANSFER">转账</SelectItem><SelectItem value="CHECK">支票</SelectItem><SelectItem value="OTHER">其他</SelectItem></SelectContent></Select></div>
          </div>
          <div v-if="form.paymentType === 'PAYMENT_IN'" class="space-y-2"><Label>客户</Label><Select v-model="form.customerId"><SelectTrigger><SelectValue placeholder="请选择客户" /></SelectTrigger><SelectContent><SelectItem v-for="c in customerOptions" :key="c.id" :value="c.id">{{ c.name }}</SelectItem></SelectContent></Select></div>
          <div v-if="form.paymentType === 'PAYMENT_OUT'" class="space-y-2"><Label>供应商</Label><Select v-model="form.supplierId"><SelectTrigger><SelectValue placeholder="请选择供应商" /></SelectTrigger><SelectContent><SelectItem v-for="s in supplierOptions" :key="s.id" :value="s.id">{{ s.name }}</SelectItem></SelectContent></Select></div>
          <div class="space-y-2"><Label>备注</Label><Textarea v-model="form.notes" rows="2" /></div>
          <DialogFooter><Button type="button" variant="outline" @click="showForm = false">取消</Button><Button type="submit">保存</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    <AlertDialog :open="actionDialogOpen" @update:open="actionDialogOpen = $event">
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>{{ actionTitle }}</AlertDialogTitle><AlertDialogDescription>{{ actionDesc }}</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>取消</AlertDialogCancel><AlertDialogAction @click="confirmAction">{{ actionBtn }}</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useTable } from '@/composables'
import { paymentApi, customerApi, supplierApi } from '@/api'
import { formatCurrency } from '@dream-crm/shared'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Plus, Download } from 'lucide-vue-next'
import { exportToFile, exportColumns } from '@/composables/useExport'

const keyword = ref('')
const showForm = ref(false)
const actionDialogOpen = ref(false)
const actionTitle = ref('')
const actionDesc = ref('')
const actionBtn = ref('')
const pendingAction = ref<(() => Promise<void>) | null>(null)
const table = useTable({ fetchData: paymentApi.list })
const customerOptions = ref<any[]>([])
const supplierOptions = ref<any[]>([])
const form = reactive({ paymentType: 'PAYMENT_IN', billDate: new Date().toISOString().split('T')[0], totalAmount: 0, paymentMode: 'CASH', customerId: undefined as number | undefined, supplierId: undefined as number | undefined, notes: '', items: [{ thisAmount: 0 }] as any[] })
const statusLabels: Record<string, string> = { DRAFT: '草稿', CONFIRMED: '已确认', CANCELLED: '已作废' }
const statusLabel = (s: string) => statusLabels[s] || s
function resetForm() { Object.assign(form, { paymentType: 'PAYMENT_IN', billDate: new Date().toISOString().split('T')[0], totalAmount: 0, paymentMode: 'CASH', customerId: undefined, supplierId: undefined, notes: '', items: [{ thisAmount: 0 }] }) }
function handleSearch() { table.handleSearch({ keyword: keyword.value }) }
async function handleSave() { try { const payload = { ...form, items: [{ thisAmount: form.totalAmount }] }; await paymentApi.create(payload); showForm.value = false; resetForm(); table.load(); toast.success('创建成功') } catch { toast.error('创建失败') } }
function handleConfirm(item: any) { actionTitle.value = '确认'; actionDesc.value = `确定确认收付款 ${item.paymentNo}？`; actionBtn.value = '确认'; pendingAction.value = async () => { await paymentApi.confirm(item.id); toast.success('确认成功'); table.load() }; actionDialogOpen.value = true }
function handleCancelPayment(item: any) { actionTitle.value = '作废'; actionDesc.value = `确定作废收付款 ${item.paymentNo}？`; actionBtn.value = '作废'; pendingAction.value = async () => { await paymentApi.cancel(item.id); toast.success('已作废'); table.load() }; actionDialogOpen.value = true }
async function confirmAction() { if (pendingAction.value) { try { await pendingAction.value() } catch { toast.error('操作失败') }; pendingAction.value = null }; actionDialogOpen.value = false }
function handleExport() {
  exportToFile({ filename: '收付款列表', columns: exportColumns.payment, data: table.state.list })
  toast.success('导出成功')
}
onMounted(async () => {
  table.load()
  try {
    const [customers, suppliers] = await Promise.all([
      customerApi.list({ pageSize: 9999 }),
      supplierApi.list({ pageSize: 9999 }),
    ])
    customerOptions.value = (customers as any).list || []
    supplierOptions.value = (suppliers as any).list || []
  } catch {}
})
</script>
