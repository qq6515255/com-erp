<script setup lang="ts">
/**
 * 通用单据打印视图组件
 * 支持所有13种单据类型的打印预览
 */
import { computed } from 'vue'
import { formatAmount, formatPrintDate } from '@/composables/usePrint'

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

interface BillData {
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
  bill: BillData
  company?: CompanyData
  billLabel?: string
  partyLabel?: string
}>()

// 单据类型中文映射
const billTypeLabels: Record<string, string> = {
  DELIVERY: '送货单',
  SALES_ORDER: '销售订单',
  SALES_RETURN: '销售退货单',
  QUOTATION: '报价单',
  PURCHASE_ORDER: '采购订单',
  PURCHASE_IN: '采购入库单',
  PURCHASE_RETURN: '采购退货单',
  STOCK_IN: '其他入库单',
  STOCK_OUT: '其他出库单',
  STOCK_SURPLUS: '盘盈单',
  STOCK_LOSS: '盘亏单',
  ASSEMBLY: '组装单',
}

const billTitle = computed(() => props.billLabel || billTypeLabels[props.bill.billType] || '单据')
const partyLabel = computed(() => props.partyLabel || '客户')
</script>

<template>
  <div id="bill-print-view" class="print-area" style="font-family: 'SimSun', 'Microsoft YaHei', serif; color: #000;">
    <!-- 公司信息 -->
    <div v-if="company" class="print-company" style="margin-bottom: 8px;">
      <div class="print-company-name" style="font-size: 18px; font-weight: 700;">{{ company.name }}</div>
      <div class="print-company-info" style="font-size: 10px; color: #666; margin-top: 2px;">
        <span v-if="company.address">地址：{{ company.address }}</span>
        <span v-if="company.phone" style="margin-left: 16px;">电话：{{ company.phone }}</span>
        <span v-if="company.taxNo" style="margin-left: 16px;">税号：{{ company.taxNo }}</span>
      </div>
    </div>

    <!-- 单据标题 -->
    <div class="print-title" style="font-size: 20px; font-weight: 700; text-align: center; margin: 12px 0 16px;">
      {{ billTitle }}
    </div>

    <!-- 单据头部信息 -->
    <div class="print-header" style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; margin-bottom: 12px; font-size: 12px;">
      <div class="print-header-item" style="display: flex; gap: 8px;">
        <span class="print-header-label" style="color: #666; min-width: 60px;">单据编号：</span>
        <span class="print-header-value" style="font-weight: 500;">{{ bill.billNo }}</span>
      </div>
      <div class="print-header-item" style="display: flex; gap: 8px;">
        <span class="print-header-label" style="color: #666; min-width: 60px;">单据日期：</span>
        <span class="print-header-value" style="font-weight: 500;">{{ formatPrintDate(bill.billDate) }}</span>
      </div>
      <div v-if="bill.customerName || bill.supplierName" class="print-header-item" style="display: flex; gap: 8px;">
        <span class="print-header-label" style="color: #666; min-width: 60px;">{{ partyLabel }}：</span>
        <span class="print-header-value" style="font-weight: 500;">{{ bill.customerName || bill.supplierName }}</span>
      </div>
      <div v-if="bill.warehouseName" class="print-header-item" style="display: flex; gap: 8px;">
        <span class="print-header-label" style="color: #666; min-width: 60px;">仓库：</span>
        <span class="print-header-value" style="font-weight: 500;">{{ bill.warehouseName }}</span>
      </div>
      <div v-if="bill.deliveryDate" class="print-header-item" style="display: flex; gap: 8px;">
        <span class="print-header-label" style="color: #666; min-width: 60px;">交货日期：</span>
        <span class="print-header-value" style="font-weight: 500;">{{ formatPrintDate(bill.deliveryDate) }}</span>
      </div>
      <div v-if="bill.deliveryMethod" class="print-header-item" style="display: flex; gap: 8px;">
        <span class="print-header-label" style="color: #666; min-width: 60px;">交货方式：</span>
        <span class="print-header-value" style="font-weight: 500;">{{ bill.deliveryMethod }}</span>
      </div>
      <div v-if="bill.handler" class="print-header-item" style="display: flex; gap: 8px;">
        <span class="print-header-label" style="color: #666; min-width: 60px;">经手人：</span>
        <span class="print-header-value" style="font-weight: 500;">{{ bill.handler }}</span>
      </div>
      <div v-if="bill.department" class="print-header-item" style="display: flex; gap: 8px;">
        <span class="print-header-label" style="color: #666; min-width: 60px;">部门：</span>
        <span class="print-header-value" style="font-weight: 500;">{{ bill.department }}</span>
      </div>
    </div>

    <!-- 明细表格 -->
    <table class="print-table" style="width: 100%; border-collapse: collapse; font-size: 11px;">
      <thead>
        <tr>
          <th style="border: 1px solid #333; padding: 4px 8px; background: #f0f0f0; text-align: center; width: 40px;">行号</th>
          <th style="border: 1px solid #333; padding: 4px 8px; background: #f0f0f0; text-align: left;">商品编码</th>
          <th style="border: 1px solid #333; padding: 4px 8px; background: #f0f0f0; text-align: left;">商品名称</th>
          <th style="border: 1px solid #333; padding: 4px 8px; background: #f0f0f0; text-align: left;">规格</th>
          <th style="border: 1px solid #333; padding: 4px 8px; background: #f0f0f0; text-align: center; width: 50px;">单位</th>
          <th style="border: 1px solid #333; padding: 4px 8px; background: #f0f0f0; text-align: right; width: 70px;">数量</th>
          <th style="border: 1px solid #333; padding: 4px 8px; background: #f0f0f0; text-align: right; width: 80px;">单价</th>
          <th style="border: 1px solid #333; padding: 4px 8px; background: #f0f0f0; text-align: right; width: 90px;">金额</th>
          <th style="border: 1px solid #333; padding: 4px 8px; background: #f0f0f0; text-align: left;">备注</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in bill.items" :key="item.lineNo">
          <td style="border: 1px solid #333; padding: 4px 8px; text-align: center;">{{ item.lineNo }}</td>
          <td style="border: 1px solid #333; padding: 4px 8px;">{{ item.productCode }}</td>
          <td style="border: 1px solid #333; padding: 4px 8px;">{{ item.productName }}</td>
          <td style="border: 1px solid #333; padding: 4px 8px;">{{ item.spec }}</td>
          <td style="border: 1px solid #333; padding: 4px 8px; text-align: center;">{{ item.unitName }}</td>
          <td style="border: 1px solid #333; padding: 4px 8px; text-align: right;">{{ item.qty }}</td>
          <td style="border: 1px solid #333; padding: 4px 8px; text-align: right;">{{ formatAmount(item.price) }}</td>
          <td style="border: 1px solid #333; padding: 4px 8px; text-align: right;">{{ formatAmount(item.amount) }}</td>
          <td style="border: 1px solid #333; padding: 4px 8px;">{{ item.notes }}</td>
        </tr>
        <!-- 空行填充 -->
        <tr v-for="i in Math.max(0, 8 - bill.items.length)" :key="'empty-' + i">
          <td style="border: 1px solid #333; padding: 4px 8px;">&nbsp;</td>
          <td style="border: 1px solid #333; padding: 4px 8px;"></td>
          <td style="border: 1px solid #333; padding: 4px 8px;"></td>
          <td style="border: 1px solid #333; padding: 4px 8px;"></td>
          <td style="border: 1px solid #333; padding: 4px 8px;"></td>
          <td style="border: 1px solid #333; padding: 4px 8px;"></td>
          <td style="border: 1px solid #333; padding: 4px 8px;"></td>
          <td style="border: 1px solid #333; padding: 4px 8px;"></td>
          <td style="border: 1px solid #333; padding: 4px 8px;"></td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td colspan="6" style="border: 1px solid #333; padding: 4px 8px; text-align: right; font-weight: 600;">合计：</td>
          <td style="border: 1px solid #333; padding: 4px 8px;"></td>
          <td style="border: 1px solid #333; padding: 4px 8px; text-align: right; font-weight: 700;">{{ formatAmount(bill.totalAmount) }}</td>
          <td style="border: 1px solid #333; padding: 4px 8px;"></td>
        </tr>
      </tfoot>
    </table>

    <!-- 备注 -->
    <div v-if="bill.notes" class="print-notes" style="margin-top: 12px; padding: 8px; border: 1px solid #ddd; font-size: 11px;">
      <span style="color: #666;">备注：</span>{{ bill.notes }}
    </div>

    <!-- 签章区域 -->
    <div class="print-signature" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 48px; font-size: 12px;">
      <div class="print-signature-item" style="border-top: 1px solid #333; padding-top: 4px; text-align: center;">
        <span>制单人：{{ bill.creatorName || '' }}</span>
      </div>
      <div class="print-signature-item" style="border-top: 1px solid #333; padding-top: 4px; text-align: center;">
        <span>审核人：{{ bill.approverName || '' }}</span>
      </div>
      <div class="print-signature-item" style="border-top: 1px solid #333; padding-top: 4px; text-align: center;">
        <span>{{ partyLabel }}签收：</span>
      </div>
    </div>

    <!-- 打印时间 -->
    <div class="print-footer" style="margin-top: 24px; text-align: center; font-size: 9px; color: #999;">
      打印时间：{{ new Date().toLocaleString('zh-CN') }}
    </div>
  </div>
</template>
