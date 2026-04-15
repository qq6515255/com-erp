<script setup lang="ts">
/**
 * 单据打印对话框组件
 */
import { Printer } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

import BillPrintView from './BillPrintView.vue'

interface Bill {
  id: number
  billNo: string
  billType: string
  billDate: string
  status: string
  customer?: { name: string }
  supplier?: { name: string }
  warehouse?: { name: string }
  items: any[]
  totalAmount?: number
  remark?: string
  createdBy?: { realName: string }
  approvedBy?: { realName: string }
  createdAt: string
}

defineProps<{
  open: boolean
  bill: Bill | null
  companyName?: string
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

// 执行打印
function handlePrint() {
  window.print()
  toast.success('打印任务已发送')
}

// 关闭对话框
function handleClose() {
  emit('update:open', false)
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-w-4xl max-h-[90vh] overflow-auto">
      <DialogHeader>
        <DialogTitle>打印预览</DialogTitle>
      </DialogHeader>

      <!-- 打印预览区域 -->
      <div class="border rounded-lg overflow-auto bg-gray-50 p-4 print:p-0 print:border-0">
        <BillPrintView
          v-if="bill"
          :bill="bill"
          :company-name="companyName"
        />
      </div>

      <DialogFooter class="print:hidden">
        <Button variant="outline" @click="handleClose">关闭</Button>
        <Button @click="handlePrint">
          <Printer class="mr-2 h-4 w-4" />
          打印
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<style>
@media print {
  /* 隐藏对话框背景 */
  .fixed.inset-0 {
    display: none !important;
  }
  /* 只显示打印内容 */
  .bill-print-view {
    display: block !important;
  }
}
</style>
