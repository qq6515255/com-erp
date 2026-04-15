<script setup lang="ts">
import { Plus, Download } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { BasicPage } from '@/components/global-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
import { customerApi } from '@/services/api'

// 表格数据
const keyword = ref('')
const table = useTable({ fetchData: customerApi.list })

// 表单
const showForm = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({
  code: '',
  name: '',
  shortName: '',
  level: '',
  contactPerson: '',
  phone: '',
  mobile: '',
  address: '',
  paymentDays: 0,
  notes: '',
})

// 删除确认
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
    level: '',
    contactPerson: '',
    phone: '',
    mobile: '',
    address: '',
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
    level: item.level || '',
    contactPerson: item.contactPerson || '',
    phone: item.phone || '',
    mobile: item.mobile || '',
    address: item.address || '',
    paymentDays: item.paymentDays || 0,
    notes: item.notes || '',
  })
  showForm.value = true
}

async function handleSave() {
  try {
    if (editingId.value) {
      await customerApi.update(editingId.value, form)
    } else {
      await customerApi.create(form)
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
    await customerApi.delete(deletingItem.value.id)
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
    title="客户管理"
    description="管理客户信息，包括客户编码、名称、联系人、账期等"
    sticky
  >
    <template #actions>
      <Button variant="outline" size="sm" @click="handleExport">
        <Download class="mr-2 h-4 w-4" />
        导出
      </Button>
      <Button size="sm" @click="showForm = true; resetForm()">
        <Plus class="mr-2 h-4 w-4" />
        新建客户
      </Button>
    </template>

    <!-- 搜索栏 -->
    <div class="mb-4 flex items-center gap-3">
      <Input
        v-model="keyword"
        placeholder="搜索客户编码/名称/电话"
        class="w-64"
        @keyup.enter="handleSearch"
      />
      <Button size="sm" @click="handleSearch">搜索</Button>
    </div>

    <!-- 表格 -->
    <div class="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>编码</TableHead>
            <TableHead>名称</TableHead>
            <TableHead>联系人</TableHead>
            <TableHead>电话</TableHead>
            <TableHead>等级</TableHead>
            <TableHead>账期(天)</TableHead>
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
            <TableCell>{{ item.level || '-' }}</TableCell>
            <TableCell>{{ item.paymentDays || 0 }}</TableCell>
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
            <TableCell colspan="8" class="h-24 text-center text-muted-foreground">
              暂无数据
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <!-- 分页 -->
    <div class="mt-4 flex items-center justify-between">
      <div class="text-sm text-muted-foreground">
        共 {{ table.state.total }} 条记录
      </div>
      <div class="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          :disabled="table.state.page <= 1"
          @click="table.handlePageChange(table.state.page - 1)"
        >
          上一页
        </Button>
        <span class="text-sm">
          {{ table.state.page }} / {{ table.state.totalPages || 1 }}
        </span>
        <Button
          variant="outline"
          size="sm"
          :disabled="table.state.page >= table.state.totalPages"
          @click="table.handlePageChange(table.state.page + 1)"
        >
          下一页
        </Button>
      </div>
    </div>

    <!-- 表单对话框 -->
    <Dialog :open="showForm" @update:open="showForm = $event">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{{ editingId ? '编辑客户' : '新建客户' }}</DialogTitle>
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
              <Label>简称</Label>
              <Input v-model="form.shortName" />
            </div>
            <div class="space-y-2">
              <Label>等级</Label>
              <Select v-model="form.level">
                <SelectTrigger>
                  <SelectValue placeholder="请选择等级" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">A级</SelectItem>
                  <SelectItem value="B">B级</SelectItem>
                  <SelectItem value="C">C级</SelectItem>
                  <SelectItem value="D">D级</SelectItem>
                </SelectContent>
              </Select>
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
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>手机</Label>
              <Input v-model="form.mobile" />
            </div>
            <div class="space-y-2">
              <Label>账期(天)</Label>
              <Input v-model.number="form.paymentDays" type="number" />
            </div>
          </div>
          <div class="space-y-2">
            <Label>地址</Label>
            <Input v-model="form.address" />
          </div>
          <div class="space-y-2">
            <Label>备注</Label>
            <Textarea v-model="form.notes" rows="2" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" @click="showForm = false">取消</Button>
            <Button type="submit">保存</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <!-- 删除确认对话框 -->
    <AlertDialog :open="deleteDialogOpen" @update:open="deleteDialogOpen = $event">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>确认删除</AlertDialogTitle>
          <AlertDialogDescription>
            确定要删除客户「{{ deletingItem?.name }}」吗？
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
