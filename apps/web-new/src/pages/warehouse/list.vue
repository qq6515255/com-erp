<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import { useTable } from '@/composables/useTable'
import { warehouseApi } from '@/services/api'

const table = useTable({ fetchData: warehouseApi.list })

const showForm = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({
  code: '',
  name: '',
  address: '',
  manager: '',
  phone: '',
  status: true,
})

const deleteDialogOpen = ref(false)
const deletingItem = ref<any>(null)

function resetForm() {
  Object.assign(form, { code: '', name: '', address: '', manager: '', phone: '', status: true })
  editingId.value = null
}

function editItem(item: any) {
  editingId.value = item.id
  Object.assign(form, {
    code: item.code,
    name: item.name,
    address: item.address || '',
    manager: item.manager || '',
    phone: item.phone || '',
    status: item.status,
  })
  showForm.value = true
}

async function handleSave() {
  try {
    if (editingId.value) {
      await warehouseApi.update(editingId.value, form)
    } else {
      await warehouseApi.create(form)
    }
    toast.success('保存成功')
    showForm.value = false
    resetForm()
    table.refresh()
  } catch {
    toast.error('保存失败')
  }
}

function handleDelete(item: any) {
  deletingItem.value = item
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  if (!deletingItem.value) return
  try {
    await warehouseApi.delete(deletingItem.value.id)
    toast.success('删除成功')
    table.refresh()
  } catch {
    toast.error('删除失败')
  } finally {
    deleteDialogOpen.value = false
    deletingItem.value = null
  }
}

onMounted(() => table.load())
</script>

<template>
  <BasicPage
    title="仓库设置"
    description="管理仓库信息"
    sticky
  >
    <template #actions>
      <Button size="sm" @click="showForm = true; resetForm()">
        <Plus class="mr-2 h-4 w-4" />
        新建仓库
      </Button>
    </template>

    <div class="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>编码</TableHead>
            <TableHead>名称</TableHead>
            <TableHead>负责人</TableHead>
            <TableHead>电话</TableHead>
            <TableHead>状态</TableHead>
            <TableHead class="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-mono">{{ item.code }}</TableCell>
            <TableCell class="font-medium">{{ item.name }}</TableCell>
            <TableCell>{{ item.manager || '-' }}</TableCell>
            <TableCell>{{ item.phone || '-' }}</TableCell>
            <TableCell>
              <Badge :variant="item.status ? 'default' : 'secondary'">
                {{ item.status ? '启用' : '停用' }}
              </Badge>
            </TableCell>
            <TableCell class="text-right">
              <Button variant="ghost" size="sm" @click="editItem(item)">编辑</Button>
              <Button
                variant="ghost"
                size="sm"
                class="text-destructive hover:text-destructive"
                @click="handleDelete(item)"
              >
                删除
              </Button>
            </TableCell>
          </TableRow>
          <TableRow v-if="!table.state.loading && table.state.list.length === 0">
            <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
              暂无数据
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <Dialog :open="showForm" @update:open="showForm = $event">
      <DialogContent class="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{{ editingId ? '编辑仓库' : '新建仓库' }}</DialogTitle>
        </DialogHeader>
        <form @submit.prevent="handleSave" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>编码 <span class="text-destructive">*</span></Label>
              <Input v-model="form.code" required :disabled="!!editingId" />
            </div>
            <div class="space-y-2">
              <Label>名称 <span class="text-destructive">*</span></Label>
              <Input v-model="form.name" required />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>负责人</Label>
              <Input v-model="form.manager" />
            </div>
            <div class="space-y-2">
              <Label>电话</Label>
              <Input v-model="form.phone" />
            </div>
          </div>
          <div class="space-y-2">
            <Label>地址</Label>
            <Input v-model="form.address" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" @click="showForm = false">取消</Button>
            <Button type="submit">保存</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <AlertDialog :open="deleteDialogOpen" @update:open="deleteDialogOpen = $event">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>确认删除</AlertDialogTitle>
          <AlertDialogDescription>
            确定要删除仓库「{{ deletingItem?.name }}」吗？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>取消</AlertDialogCancel>
          <AlertDialogAction
            class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            @click="confirmDelete"
          >
            删除
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </BasicPage>
</template>
