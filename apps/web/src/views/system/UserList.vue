<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">用户管理</h2>
      <Button @click="showForm = true; resetForm()"><Plus class="mr-2 h-4 w-4" />新建用户</Button>
    </div>
    <div class="rounded-lg border">
      <Table>
        <TableHeader><TableRow><TableHead>用户名</TableHead><TableHead>姓名</TableHead><TableHead>角色</TableHead><TableHead class="text-center">状态</TableHead><TableHead>操作</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-mono">{{ item.username }}</TableCell>
            <TableCell>{{ item.realName || '-' }}</TableCell>
            <TableCell><Badge variant="outline">{{ item.role?.name || '-' }}</Badge></TableCell>
            <TableCell class="text-center"><Badge :variant="item.status ? 'default' : 'secondary'">{{ item.status ? '启用' : '停用' }}</Badge></TableCell>
            <TableCell>
              <div class="flex items-center gap-1">
                <Button variant="ghost" size="sm" @click="editItem(item)">编辑</Button>
                <Button variant="ghost" size="sm" @click="handleResetPassword(item)">重置密码</Button>
                <Button variant="ghost" size="sm" class="text-destructive" @click="deletingItem = item; deleteDialogOpen = true">删除</Button>
              </div>
            </TableCell>
          </TableRow>
          <TableRow v-if="!table.state.loading && table.state.list.length === 0"><TableCell colspan="5" class="h-24 text-center text-muted-foreground">暂无数据</TableCell></TableRow>
        </TableBody>
      </Table>
    </div>
    <Dialog :open="showForm" @update:open="showForm = $event">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader><DialogTitle>{{ editingId ? '编辑用户' : '新建用户' }}</DialogTitle></DialogHeader>
        <form @submit.prevent="handleSave" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2"><Label>用户名 <span class="text-destructive">*</span></Label><Input v-model="form.username" required :disabled="!!editingId" /></div>
            <div class="space-y-2"><Label>姓名</Label><Input v-model="form.realName" /></div>
          </div>
          <div v-if="!editingId" class="space-y-2"><Label>密码 <span class="text-destructive">*</span></Label><Input v-model="form.password" type="password" required /></div>
          <div class="space-y-2"><Label>角色</Label><Select v-model="form.roleId"><SelectTrigger><SelectValue placeholder="选择角色" /></SelectTrigger><SelectContent><SelectItem v-for="r in roles" :key="r.id" :value="r.id.toString()">{{ r.name }}</SelectItem></SelectContent></Select></div>
          <DialogFooter><Button type="button" variant="outline" @click="showForm = false">取消</Button><Button type="submit">保存</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    <AlertDialog :open="deleteDialogOpen" @update:open="deleteDialogOpen = $event">
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>确认删除</AlertDialogTitle><AlertDialogDescription>确定要删除用户「{{ deletingItem?.username }}」吗？</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>取消</AlertDialogCancel><AlertDialogAction @click="confirmDelete" class="bg-destructive text-destructive-foreground hover:bg-destructive/90">删除</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useTable } from '@/composables'
import { userApi, roleApi } from '@/api'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Plus } from 'lucide-vue-next'

const showForm = ref(false)
const editingId = ref<number | null>(null)
const deleteDialogOpen = ref(false)
const deletingItem = ref<any>(null)
const roles = ref<any[]>([])
const table = useTable({ fetchData: userApi.list })
const form = reactive({ username: '', realName: '', password: '', roleId: '' })

function resetForm() { Object.assign(form, { username: '', realName: '', password: '', roleId: '' }); editingId.value = null }
function editItem(item: any) { editingId.value = item.id; Object.assign(form, { username: item.username, realName: item.realName || '', password: '', roleId: item.roleId?.toString() || '' }); showForm.value = true }
async function handleSave() { try { const payload = { ...form }; if (editingId.value) { delete (payload as any).password; await userApi.update(editingId.value, payload) } else { await userApi.create(payload) }; showForm.value = false; resetForm(); table.load(); toast.success('保存成功') } catch { toast.error('保存失败') } }
async function handleResetPassword(item: any) { try { await userApi.resetPassword(item.id, '123456'); toast.success('密码已重置为 123456') } catch { toast.error('重置失败') } }
async function confirmDelete() { if (!deletingItem.value) return; try { await userApi.delete(deletingItem.value.id); table.load(); toast.success('删除成功') } catch { toast.error('删除失败') } finally { deleteDialogOpen.value = false; deletingItem.value = null } }
onMounted(async () => { table.load(); try { const data = await roleApi.list(); roles.value = data?.list || (Array.isArray(data) ? data : []) } catch {} })
</script>
