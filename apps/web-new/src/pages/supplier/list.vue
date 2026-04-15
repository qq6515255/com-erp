<script setup lang="ts">
import { Plus, Download } from 'lucide-vue-next'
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
import { supplierApi } from '@/services/api'

const keyword = ref('')
const table = useTable({ fetchData: supplierApi.list })

const showForm = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({
  code: '',
  name: '',
  shortName: '',
  contactPerson: '',
  phone: '',
  mobile: '',
  address: '',
  bankName: '',
  bankAccount: '',
  paymentDays: 0,
  notes: '',
})

const deleteDialogOpen = ref(false)
const deletingItem = ref<any>(null)

function handleSearch() {
  table.handleSearch({ keyword: keyword.value })
}

function resetForm() {
  Object.assign(form, {
    code: '',
    name: '',
    shortName: '',
    contactPerson: '',
    phone: '',
    mobile: '',
    address: '',
    bankName: '',
    bankAccount: '',
    paymentDays: 0,
    notes: '',
  })
  editingId.value = null
}

function editItem(item: any) {
  editingId.value = item.id
  Object.assign(form, {
    code: item.code,
    name: item.name,
    shortName: item.shortName || '',
    contactPerson: item.contactPerson || '',
    phone: item.phone || '',
    mobile: item.mobile || '',
    address: item.address || '',
    bankName: item.bankName || '',
    bankAccount: item.bankAccount || '',
    paymentDays: item.paymentDays || 0,
    notes: item.notes || '',
  })
  showForm.value = true
}

async function handleSave() {
  try {
    if (editingId.value) {
      await supplierApi.update(editingId.value, form)
    } else {
      await supplierApi.create(form)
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
    await supplierApi.delete(deletingItem.value.id)
    toast.success('删除成功')
    table.refresh()
  } catch {
    toast.error('删除失败')
  } finally {
    deleteDialogOpen.value = false
    deletingItem.value = null
  }
}

function handleExport() {
  toast.success('导出成功')
}

onMounted(() => table.load())
</script>

<template>
  <BasicPage
    title="供应商管理"
    description="管理供应商信息"
    sticky
  >
    <template #actions>
      <Button variant="outline" size="sm" @click="handleExport">
        <Download class="mr-2 h-4 w-4" />
        导出
      </Button>
      <Button size="sm" @click="showForm = true; resetForm()">
        <Plus class="mr-2 h-4 w-4" />
        新建供应商
      </Button>
    </template>

    <div class="mb-4 flex items-center gap-3">
      <Input
        v-model="keyword"
        placeholder="搜索供应商编码/名称/电话"
        class="w-64"
        @keyup.enter="handleSearch"
      />
      <Button size="sm" @click="handleSearch">搜索</Button>
    </div>

    <div class="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>编码</TableHead>
            <TableHead>名称</TableHead>
            <TableHead>联系人</TableHead>
            <TableHead>电话</TableHead>
            <TableHead>状态</TableHead>
            <TableHead class="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-mono">{{ item.code }}</TableCell>
            <TableCell class="font-medium">{{ item.name }}</TableCell>
            <TableCell>{{ item.contactPerson || '-' }}</TableCell>
            <TableCell>{{ item.phone || item.mobile || '-' }}</TableCell>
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
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{{ editingId ? '编辑供应商' : '新建供应商' }}</DialogTitle>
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
              <Label>联系人</Label>
              <Input v-model="form.contactPerson" />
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
            确定要删除供应商「{{ deletingItem?.name }}」吗？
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
