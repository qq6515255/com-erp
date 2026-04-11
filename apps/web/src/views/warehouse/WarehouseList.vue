<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">仓库管理</h2>
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="handleExport"><Download class="mr-2 h-4 w-4" />导出</Button>
        <Button @click="showForm = true; resetForm()"><Plus class="mr-2 h-4 w-4" />新建仓库</Button>
      </div>
    </div>
    <div class="rounded-lg border">
      <Table>
        <TableHeader><TableRow><TableHead>编码</TableHead><TableHead>名称</TableHead><TableHead>地址</TableHead><TableHead>状态</TableHead><TableHead class="text-right">操作</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableRow v-for="item in warehouses" :key="item.id">
            <TableCell class="font-mono">{{ item.code }}</TableCell>
            <TableCell class="font-medium">{{ item.name }}</TableCell>
            <TableCell class="text-muted-foreground">{{ item.address || '-' }}</TableCell>
            <TableCell><Badge :variant="item.status ? 'default' : 'secondary'">{{ item.status ? '启用' : '停用' }}</Badge></TableCell>
            <TableCell class="text-right">
              <Button variant="ghost" size="sm" @click="editItem(item)">编辑</Button>
              <Button variant="ghost" size="sm" class="text-destructive" @click="deletingItem = item; deleteDialogOpen = true">删除</Button>
            </TableCell>
          </TableRow>
          <TableRow v-if="warehouses.length === 0"><TableCell colspan="5" class="h-24 text-center text-muted-foreground">暂无数据</TableCell></TableRow>
        </TableBody>
      </Table>
    </div>
    <Dialog :open="showForm" @update:open="showForm = $event">
      <DialogContent class="sm:max-w-[400px]">
        <DialogHeader><DialogTitle>{{ editingId ? '编辑仓库' : '新建仓库' }}</DialogTitle></DialogHeader>
        <form @submit.prevent="handleSave" class="space-y-4">
          <div class="space-y-2"><Label>编码 <span class="text-destructive">*</span></Label><Input v-model="form.code" required :disabled="!!editingId" /></div>
          <div class="space-y-2"><Label>名称 <span class="text-destructive">*</span></Label><Input v-model="form.name" required /></div>
          <div class="space-y-2"><Label>地址</Label><Input v-model="form.address" /></div>
          <div class="space-y-2"><Label>备注</Label><Textarea v-model="form.notes" rows="2" /></div>
          <DialogFooter><Button type="button" variant="outline" @click="showForm = false">取消</Button><Button type="submit">保存</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    <AlertDialog :open="deleteDialogOpen" @update:open="deleteDialogOpen = $event">
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>确认删除</AlertDialogTitle><AlertDialogDescription>确定要删除仓库「{{ deletingItem?.name }}」吗？</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>取消</AlertDialogCancel><AlertDialogAction @click="confirmDelete" class="bg-destructive text-destructive-foreground hover:bg-destructive/90">删除</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { warehouseApi } from '@/api'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Plus, Download } from 'lucide-vue-next'
import { exportToFile, exportColumns } from '@/composables/useExport'

const warehouses = ref<any[]>([])
const showForm = ref(false)
const editingId = ref<number | null>(null)
const deleteDialogOpen = ref(false)
const deletingItem = ref<any>(null)
const form = reactive({ code: '', name: '', address: '', notes: '' })

function resetForm() { Object.assign(form, { code: '', name: '', address: '', notes: '' }); editingId.value = null }
function editItem(item: any) { editingId.value = item.id; Object.assign(form, { code: item.code, name: item.name, address: item.address || '', notes: item.notes || '' }); showForm.value = true }

async function loadList() { try { const res = await warehouseApi.list(); warehouses.value = res?.list || (Array.isArray(res) ? res : []) } catch { toast.error('加载失败') } }
async function handleSave() {
  try { editingId.value ? await warehouseApi.update(editingId.value, form) : await warehouseApi.create(form); showForm.value = false; resetForm(); loadList(); toast.success('保存成功') } catch { toast.error('保存失败') }
}
async function confirmDelete() {
  if (!deletingItem.value) return
  try { await warehouseApi.delete(deletingItem.value.id); loadList(); toast.success('删除成功') } catch { toast.error('删除失败') }
  finally { deleteDialogOpen.value = false; deletingItem.value = null }
}
function handleExport() {
  exportToFile({ filename: '仓库列表', columns: exportColumns.warehouse, data: warehouses.value })
  toast.success('导出成功')
}
onMounted(() => loadList())
</script>
