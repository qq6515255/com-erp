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
import { batchApi } from '@/services/api'

const table = useTable({ fetchData: batchApi.list })

const showForm = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({
  batchNo: '',
  productId: null as number | null,
  productionDate: '',
  expiryDate: '',
  quantity: 0,
})

const deleteDialogOpen = ref(false)
const deletingItem = ref<any>(null)

function resetForm() {
  Object.assign(form, { batchNo: '', productId: null, productionDate: '', expiryDate: '', quantity: 0 })
  editingId.value = null
}

function editItem(item: any) {
  editingId.value = item.id
  Object.assign(form, {
    batchNo: item.batchNo,
    productId: item.productId,
    productionDate: item.productionDate || '',
    expiryDate: item.expiryDate || '',
    quantity: item.quantity || 0,
  })
  showForm.value = true
}

async function handleSave() {
  try {
    if (editingId.value) {
      await batchApi.update(editingId.value, form)
    } else {
      await batchApi.create(form)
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
    await batchApi.update(deletingItem.value.id, { status: 'deleted' })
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
    title="批次管理"
    description="管理商品批次信息"
    sticky
  >
    <template #actions>
      <Button size="sm" @click="showForm = true; resetForm()">
        <Plus class="mr-2 h-4 w-4" />
        新建批次
      </Button>
    </template>

    <div class="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>批次号</TableHead>
            <TableHead>商品</TableHead>
            <TableHead>生产日期</TableHead>
            <TableHead>有效期至</TableHead>
            <TableHead class="text-right">数量</TableHead>
            <TableHead>状态</TableHead>
            <TableHead class="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="item in table.state.list" :key="item.id">
            <TableCell class="font-mono">{{ item.batchNo }}</TableCell>
            <TableCell>{{ item.product?.name || '-' }}</TableCell>
            <TableCell>{{ item.productionDate || '-' }}</TableCell>
            <TableCell>{{ item.expiryDate || '-' }}</TableCell>
            <TableCell class="text-right font-mono">{{ item.quantity }}</TableCell>
            <TableCell>
              <Badge :variant="item.status === 'normal' ? 'default' : 'secondary'">
                {{ item.status === 'normal' ? '正常' : item.status }}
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
            <TableCell colspan="7" class="h-24 text-center text-muted-foreground">
              暂无数据
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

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

    <Dialog :open="showForm" @update:open="showForm = $event">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{{ editingId ? '编辑批次' : '新建批次' }}</DialogTitle>
        </DialogHeader>
        <form @submit.prevent="handleSave" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>批次号 <span class="text-destructive">*</span></Label>
              <Input v-model="form.batchNo" required />
            </div>
            <div class="space-y-2">
              <Label>数量</Label>
              <Input v-model.number="form.quantity" type="number" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>生产日期</Label>
              <Input v-model="form.productionDate" type="date" />
            </div>
            <div class="space-y-2">
              <Label>有效期至</Label>
              <Input v-model="form.expiryDate" type="date" />
            </div>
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
            确定要删除批次「{{ deletingItem?.batchNo }}」吗？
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
