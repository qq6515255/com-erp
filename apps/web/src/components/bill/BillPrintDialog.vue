<script setup lang="ts">
/**
 * 单据打印预览对话框
 * 加载单据详情 → 显示打印预览 → 调用浏览器打印
 */
import { ref, watch } from 'vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Loader2, Printer } from 'lucide-vue-next'
import { printElement } from '@/composables/usePrint'
import BillPrintView from './BillPrintView.vue'
import { billApi, systemApi } from '@/api'
import { toast } from 'vue-sonner'

interface BillItem {
  lineNo: number
  productName?: string
  productCode?: string
  spec?: string
  unitName?: string
  qty: number | string
  price: number | string
  amount: number | string
  warehouseName?: string
  notes?: string
}

interface BillDetail {
  id: number
  billNo: string
  billType: string
  billDate: string
  status: string
  customerName?: string
  supplierName?: string
  warehouseName?: string
  deliveryDate?: string
  deliveryMethod?: string
  handler?: string
  department?: string
  notes?: string
  totalAmount: number | string
  items: BillItem[]
  creatorName?: string
  approverName?: string
  approvedAt?: string
}

interface CompanyData {
  name: string
  shortName?: string
  address?: string
  phone?: string
  taxNo?: string
  bankName?: string
  bankAccount?: string
}

const props = defineProps<{
  open: boolean
  billId: number | null
  billLabel?: string
  partyLabel?: string
}>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
}>()

const loading = ref(false)
const billData = ref<BillDetail | null>(null)
const companyData = ref<CompanyData | null>(null)

// 加载单据详情
watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen && props.billId) {
      loading.value = true
      try {
        const [bill, company] = await Promise.all([
          billApi.detail(props.billId),
          systemApi.getCompany(),
        ])
        billData.value = bill
        companyData.value = company
      } catch (err: any) {
        toast.error('加载单据失败', { description: err.message })
      } finally {
        loading.value = false
      }
    }
  }
)

// 打印
function handlePrint() {
  printElement('bill-print-view', `${billData.value?.billNo || '单据'} - 打印`)
}

// 关闭
function handleClose() {
  emit('update:open', false)
  billData.value = null
}
</script>

<template>
  <Dialog :open="open" @update:open="handleClose">
    <DialogContent class="max-w-4xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>打印预览</DialogTitle>
      </DialogHeader>

      <div v-if="loading" class="flex items-center justify-center py-20">
        <Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
        <span class="ml-2 text-muted-foreground">加载中...</span>
      </div>

      <div v-else-if="billData" class="border rounded-lg p-6 bg-white">
        <BillPrintView
          :bill="billData"
          :company="companyData || undefined"
          :bill-label="billLabel"
          :party-label="partyLabel"
        />
      </div>

      <DialogFooter>
        <Button variant="outline" @click="handleClose">关闭</Button>
        <Button @click="handlePrint" :disabled="!billData">
          <Printer class="h-4 w-4 mr-2" />
          打印
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
