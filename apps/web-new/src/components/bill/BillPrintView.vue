<script setup lang="ts">
/**
 * 单据打印视图组件
 * 用于显示和打印单据内容
 */
import { computed } from 'vue'

interface BillItem {
  productId: number
  product?: {
    code: string
    name: string
    spec?: string
    defaultUnit?: { shortName: string }
  }
  quantity: number
  price?: number
  amount?: number
}

interface Bill {
  id: number
  billNo: string
  billType: string
  billDate: string
  status: string
  customer?: { name: string }
  supplier?: { name: string }
  warehouse?: { name: string }
  items: BillItem[]
  totalAmount?: number
  remark?: string
  createdBy?: { realName: string }
  approvedBy?: { realName: string }
  createdAt: string
}

const props = defineProps<{
  bill: Bill
  companyName?: string
}>()

// 单据类型名称映射
const billTypeNameMap: Record<string, string> = {
  DELIVERY: '送货单',
  PURCHASE_ORDER: '采购订单',
  PURCHASE_IN: '采购入仓',
  PURCHASE_RETURN: '采购退货',
  SALES_ORDER: '销售订单',
  QUOTATION: '报价单',
  SALES_RETURN: '销售退货',
  STOCK_IN: '入仓单',
  STOCK_OUT: '出仓单',
  STOCK_SURPLUS: '报溢单',
  STOCK_LOSS: '报损单',
  ASSEMBLY: '组装单',
}

const billTypeName = computed(() => {
  return billTypeNameMap[props.bill.billType] || props.bill.billType
})

// 计算合计金额
const totalAmount = computed(() => {
  return props.bill.totalAmount || props.bill.items.reduce((sum, item) => {
    return sum + (item.quantity * (item.price || 0))
  }, 0)
})

// 格式化日期
function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  return dateStr.split('T')[0]
}
</script>

<template>
  <div class="bill-print-view p-6 bg-white text-black">
    <!-- 标题 -->
    <h1 class="text-xl font-bold text-center mb-6">
      {{ companyName || '公司名称' }} - {{ billTypeName }}
    </h1>

    <!-- 单据信息 -->
    <div class="flex justify-between mb-4 text-sm">
      <div>单据编号: {{ bill.billNo }}</div>
      <div>日期: {{ formatDate(bill.billDate) }}</div>
    </div>

    <!-- 客户/供应商/仓库信息 -->
    <div class="flex justify-between mb-4 text-sm">
      <div v-if="bill.customer">客户: {{ bill.customer.name }}</div>
      <div v-if="bill.supplier">供应商: {{ bill.supplier.name }}</div>
      <div v-if="bill.warehouse">仓库: {{ bill.warehouse.name }}</div>
    </div>

    <!-- 商品明细表 -->
    <table class="w-full border-collapse mb-4 text-sm">
      <thead>
        <tr class="bg-gray-100">
          <th class="border border-gray-300 px-2 py-1 w-12">序号</th>
          <th class="border border-gray-300 px-2 py-1">商品编码</th>
          <th class="border border-gray-300 px-2 py-1">商品名称</th>
          <th class="border border-gray-300 px-2 py-1">规格</th>
          <th class="border border-gray-300 px-2 py-1 w-16 text-right">数量</th>
          <th class="border border-gray-300 px-2 py-1 w-12">单位</th>
          <th class="border border-gray-300 px-2 py-1 w-20 text-right">单价</th>
          <th class="border border-gray-300 px-2 py-1 w-24 text-right">金额</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, index) in bill.items" :key="index">
          <td class="border border-gray-300 px-2 py-1 text-center">{{ index + 1 }}</td>
          <td class="border border-gray-300 px-2 py-1">{{ item.product?.code || '' }}</td>
          <td class="border border-gray-300 px-2 py-1">{{ item.product?.name || '' }}</td>
          <td class="border border-gray-300 px-2 py-1">{{ item.product?.spec || '-' }}</td>
          <td class="border border-gray-300 px-2 py-1 text-right">{{ item.quantity }}</td>
          <td class="border border-gray-300 px-2 py-1 text-center">{{ item.product?.defaultUnit?.shortName || '' }}</td>
          <td class="border border-gray-300 px-2 py-1 text-right">{{ item.price?.toFixed(2) || '0.00' }}</td>
          <td class="border border-gray-300 px-2 py-1 text-right">{{ (item.quantity * (item.price || 0)).toFixed(2) }}</td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td colspan="7" class="border border-gray-300 px-2 py-1 text-right font-bold">合计:</td>
          <td class="border border-gray-300 px-2 py-1 text-right font-bold">{{ totalAmount.toFixed(2) }}</td>
        </tr>
      </tfoot>
    </table>

    <!-- 备注 -->
    <div class="mb-4 text-sm">
      备注: {{ bill.remark || '无' }}
    </div>

    <!-- 签字区域 -->
    <div class="mt-12 flex justify-around text-sm">
      <div>制单人: {{ bill.createdBy?.realName || '' }}</div>
      <div>审核人: {{ bill.approvedBy?.realName || '' }}</div>
      <div>签收人: ____________</div>
    </div>

    <!-- 打印时间 -->
    <div class="mt-8 text-xs text-gray-400 text-right">
      打印时间: {{ new Date().toLocaleString() }}
    </div>
  </div>
</template>

<style scoped>
@media print {
  .bill-print-view {
    padding: 0;
  }
}
</style>
