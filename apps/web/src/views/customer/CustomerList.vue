<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Input v-model="keyword" placeholder="搜索客户编码/名称/电话" class="w-64" @keyup.enter="handleSearch" />
        <Button @click="handleSearch" size="sm">搜索</Button>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="handleExport"><Download class="mr-2 h-4 w-4" />导出</Button>
        <Button @click="showForm = true; resetForm()"><Plus class="mr-2 h-4 w-4" />新建客户</Button>
      </div>
    </div>

    <div class="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>编码</TableHead><TableHead>名称</TableHead><TableHead>联系人</TableHead>
            <TableHead>电话</TableHead><TableHead>等级</TableHead><TableHead>账期(天)</TableHead>
            <TableHead>状态</TableHead><TableHead class="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-mono">{{ item.code }}</TableCell>
            <TableCell class="font-medium">{{ item.name }}</TableCell>
            <TableCell>{{ item.contactPerson || '-' }}</TableCell>
            <TableCell>{{ item.phone || item.mobile || '-' }}</TableCell>
            <TableCell>{{ item.level }}</TableCell>
            <TableCell>{{ item.paymentDays }}</TableCell>
            <TableCell><Badge :variant="item.status ? 'default' : 'secondary'">{{ item.status ? '启用' : '停用' }}</Badge></TableCell>
            <TableCell class="text-right">
              <Button variant="ghost" size="sm" @click="editItem(item)">编辑</Button>
              <Button variant="ghost" size="sm" class="text-destructive" @click="deletingItem = item; deleteDialogOpen = true">删除</Button>
            </TableCell>
          </TableRow>
          <TableRow v-if="!table.state.loading && table.state.list.length === 0">
            <TableCell colspan="8" class="h-24 text-center text-muted-foreground">暂无数据</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <div class="flex items-center justify-between text-sm">
      <span class="text-muted-foreground">共 {{ table.state.total }} 条</span>
      <div class="flex items-center gap-1">
        <Button v-for="p in Math.min(table.state.totalPages, 10)" :key="p" @click="table.handlePageChange(p)"
          :variant="p === table.state.page ? 'default' : 'outline'" size="sm" class="h-8 w-8 p-0">{{ p }}</Button>
      </div>
    </div>

    <Dialog :open="showForm" @update:open="showForm = $event">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader><DialogTitle>{{ editingId ? '编辑客户' : '新建客户' }}</DialogTitle></DialogHeader>
        <form @submit.prevent="handleSave" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2"><Label>编码 <span class="text-destructive">*</span></Label><Input v-model="form.code" required :disabled="!!editingId" /></div>
            <div class="space-y-2"><Label>名称 <span class="text-destructive">*</span></Label><Input v-model="form.name" required /></div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2"><Label>简称</Label><Input v-model="form.shortName" /></div>
            <div class="space-y-2"><Label>等级</Label>
              <Select v-model="form.level"><SelectTrigger><SelectValue placeholder="请选择等级" /></SelectTrigger><SelectContent><SelectItem value="A">A级</SelectItem><SelectItem value="B">B级</SelectItem><SelectItem value="C">C级</SelectItem><SelectItem value="D">D级</SelectItem></SelectContent></Select>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2"><Label>联系人</Label><Input v-model="form.contactPerson" /></div>
            <div class="space-y-2"><Label>电话</Label><Input v-model="form.phone" /></div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2"><Label>手机</Label><Input v-model="form.mobile" /></div>
            <div class="space-y-2"><Label>账期(天)</Label><Input v-model.number="form.paymentDays" type="number" /></div>
          </div>
          <div class="space-y-2"><Label>地址</Label><Input v-model="form.address" /></div>
          <div class="space-y-2"><Label>备注</Label><Textarea v-model="form.notes" rows="2" /></div>
          <DialogFooter>
            <Button type="button" variant="outline" @click="showForm = false">取消</Button>
            <Button type="submit">保存</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <AlertDialog :open="deleteDialogOpen" @update:open="deleteDialogOpen = $event">
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>确认删除</AlertDialogTitle><AlertDialogDescription>确定要删除客户「{{ deletingItem?.name }}」吗？</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>取消</AlertDialogCancel><AlertDialogAction @click="confirmDelete" class="bg-destructive text-destructive-foreground hover:bg-destructive/90">删除</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useTable } from '@/composables'
import { customerApi } from '@/api'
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
const editingId = ref<number | null>(null)
const deleteDialogOpen = ref(false)
const deletingItem = ref<any>(null)
const table = useTable({ fetchData: customerApi.list })
const form = reactive({ code: '', name: '', shortName: '', level: '', contactPerson: '', phone: '', mobile: '', address: '', area: '', paymentDays: 0, notes: '' })

function resetForm() { Object.assign(form, { code: '', name: '', shortName: '', level: '', contactPerson: '', phone: '', mobile: '', address: '', area: '', paymentDays: 0, notes: '' }); editingId.value = null }
function editItem(item: any) { editingId.value = item.id; Object.assign(form, { code: item.code, name: item.name, shortName: item.shortName || '', level: item.level || '', contactPerson: item.contactPerson || '', phone: item.phone || '', mobile: item.mobile || '', address: item.address || '', area: item.area || '', paymentDays: item.paymentDays, notes: item.notes || '' }); showForm.value = true }
function handleSearch() { table.handleSearch({ keyword: keyword.value }) }

async function handleSave() {
  try { editingId.value ? await customerApi.update(editingId.value, form) : await customerApi.create(form); showForm.value = false; resetForm(); table.load(); toast.success('保存成功') }
  catch { toast.error('保存失败') }
}
async function confirmDelete() {
  if (!deletingItem.value) return
  try { await customerApi.delete(deletingItem.value.id); table.load(); toast.success('删除成功') } catch { toast.error('删除失败') }
  finally { deleteDialogOpen.value = false; deletingItem.value = null }
}
function handleExport() {
  exportToFile({ filename: '客户列表', columns: exportColumns.customer, data: table.state.list })
  toast.success('导出成功')
}
onMounted(() => table.load())
</script>
