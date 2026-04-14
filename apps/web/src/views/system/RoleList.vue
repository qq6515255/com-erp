<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">角色管理</h2>
      <Button @click="showForm = true; resetForm()"><Plus class="mr-2 h-4 w-4" />新建角色</Button>
    </div>
    <div class="rounded-lg border">
      <Table>
        <TableHeader><TableRow><TableHead>角色名</TableHead><TableHead>描述</TableHead><TableHead>权限数</TableHead><TableHead>操作</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-medium">{{ item.name }}</TableCell>
            <TableCell class="text-muted-foreground">{{ item.description || '-' }}</TableCell>
            <TableCell><Badge variant="outline">{{ item.permissions?.length || 0 }}</Badge></TableCell>
            <TableCell>
              <Button variant="ghost" size="sm" @click="editItem(item)">编辑</Button>
              <Button variant="ghost" size="sm" class="text-destructive" @click="deletingItem = item; deleteDialogOpen = true">删除</Button>
            </TableCell>
          </TableRow>
          <TableRow v-if="!table.state.loading && table.state.list.length === 0"><TableCell colspan="4" class="h-24 text-center text-muted-foreground">暂无数据</TableCell></TableRow>
        </TableBody>
      </Table>
    </div>
    <Dialog :open="showForm" @update:open="showForm = $event">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader><DialogTitle>{{ editingId ? '编辑角色' : '新建角色' }}</DialogTitle></DialogHeader>
        <form @submit.prevent="handleSave" class="space-y-4">
          <div class="space-y-2"><Label>角色名 <span class="text-destructive">*</span></Label><Input v-model="form.name" required /></div>
          <div class="space-y-2"><Label>描述</Label><Input v-model="form.description" /></div>
          <div class="space-y-2"><Label>权限</Label>
            <div class="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border rounded-lg p-3">
              <label v-for="p in allPermissions" :key="p.id" class="flex items-center gap-2 text-sm"><Checkbox :value="String(p.id)" :checked="form.permissionIds.includes(p.id)" @update:checked="(v: boolean) => { if (v) form.permissionIds.push(p.id); else form.permissionIds = form.permissionIds.filter((id: number) => id !== p.id) }" />{{ p.name }}</label>
            </div>
          </div>
          <DialogFooter><Button type="button" variant="outline" @click="showForm = false">取消</Button><Button type="submit">保存</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    <AlertDialog :open="deleteDialogOpen" @update:open="deleteDialogOpen = $event">
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>确认删除</AlertDialogTitle><AlertDialogDescription>确定要删除角色「{{ deletingItem?.name }}」吗？</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>取消</AlertDialogCancel><AlertDialogAction @click="confirmDelete" class="bg-destructive text-destructive-foreground hover:bg-destructive/90">删除</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useTable } from '@/composables'
import { roleApi } from '@/api'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Plus } from 'lucide-vue-next'

const showForm = ref(false)
const editingId = ref<number | null>(null)
const deleteDialogOpen = ref(false)
const deletingItem = ref<any>(null)
const allPermissions = ref<any[]>([])
const table = useTable({ fetchData: roleApi.list })
const form = reactive({ name: '', description: '', permissionIds: [] as number[] })

function resetForm() { Object.assign(form, { name: '', description: '', permissionIds: [] }); editingId.value = null }
function editItem(item: any) { editingId.value = item.id; Object.assign(form, { name: item.name, description: item.description || '', permissionIds: item.permissions?.map((p: any) => p.id) || [] }); showForm.value = true }
async function handleSave() { try { editingId.value ? await roleApi.update(editingId.value, form) : await roleApi.create(form); showForm.value = false; resetForm(); table.load(); toast.success('保存成功') } catch { toast.error('保存失败') } }
async function confirmDelete() { if (!deletingItem.value) return; try { await roleApi.delete(deletingItem.value.id); table.load(); toast.success('删除成功') } catch { toast.error('删除失败') } finally { deleteDialogOpen.value = false; deletingItem.value = null } }
onMounted(async () => { table.load(); try { const data = await roleApi.permissions(); allPermissions.value = Array.isArray(data) ? data : data?.list || [] } catch {} })
</script>
