<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">商品分类</h2>
      <Button @click="showForm = true; resetForm()">
        <Plus class="mr-2 h-4 w-4" /> 新建分类
      </Button>
    </div>

    <div class="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>分类名称</TableHead>
            <TableHead class="text-center">排序</TableHead>
            <TableHead>操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="item in categories" :key="item.id">
            <TableCell class="font-medium">{{ item.name }}</TableCell>
            <TableCell class="text-center">{{ item.sortOrder || 0 }}</TableCell>
            <TableCell>
              <Button variant="ghost" size="sm" @click="editItem(item)">编辑</Button>
              <Button variant="ghost" size="sm" class="text-destructive" @click="deletingItem = item; deleteDialogOpen = true">删除</Button>
            </TableCell>
          </TableRow>
          <TableRow v-if="categories.length === 0">
            <TableCell colspan="3" class="h-24 text-center text-muted-foreground">暂无数据</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <!-- 新建/编辑弹窗 -->
    <Dialog :open="showForm" @update:open="showForm = $event">
      <DialogContent class="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{{ editingId ? '编辑分类' : '新建分类' }}</DialogTitle>
        </DialogHeader>
        <form @submit.prevent="handleSave" class="space-y-4">
          <div class="space-y-2">
            <Label for="catName">分类名称 <span class="text-destructive">*</span></Label>
            <Input id="catName" v-model="form.name" required />
          </div>
          <div class="space-y-2">
            <Label for="catSort">排序</Label>
            <Input id="catSort" v-model.number="form.sortOrder" type="number" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" @click="showForm = false">取消</Button>
            <Button type="submit">保存</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <!-- 删除确认 -->
    <AlertDialog :open="deleteDialogOpen" @update:open="deleteDialogOpen = $event">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>确认删除</AlertDialogTitle>
          <AlertDialogDescription>确定要删除分类「{{ deletingItem?.name }}」吗？</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>取消</AlertDialogCancel>
          <AlertDialogAction @click="confirmDelete" class="bg-destructive text-destructive-foreground hover:bg-destructive/90">删除</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { categoryApi } from '@/api'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Plus } from 'lucide-vue-next'

const categories = ref<any[]>([])
const showForm = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({ name: '', sortOrder: 0 })
const deleteDialogOpen = ref(false)
const deletingItem = ref<any>(null)

function resetForm() {
  Object.assign(form, { name: '', sortOrder: 0 })
  editingId.value = null
}

function editItem(item: any) {
  editingId.value = item.id
  Object.assign(form, { name: item.name, sortOrder: item.sortOrder || 0 })
  showForm.value = true
}

async function loadList() {
  try {
    const res = await categoryApi.list()
    categories.value = res?.list || (Array.isArray(res) ? res : [])
  } catch { toast.error('加载分类失败') }
}

async function handleSave() {
  try {
    if (editingId.value) {
      await categoryApi.update(editingId.value, form)
      toast.success('更新成功')
    } else {
      await categoryApi.create(form)
      toast.success('创建成功')
    }
    showForm.value = false
    resetForm()
    loadList()
  } catch { toast.error('保存失败') }
}

async function confirmDelete() {
  if (!deletingItem.value) return
  try {
    await categoryApi.delete(deletingItem.value.id)
    toast.success('删除成功')
    loadList()
  } catch { toast.error('删除失败') }
  finally { deleteDialogOpen.value = false; deletingItem.value = null }
}

onMounted(() => loadList())
</script>
