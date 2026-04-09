<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <input v-model="keyword" placeholder="搜索收付款编号"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm w-64 focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
          @keyup.enter="handleSearch" />
        <select v-model="typeFilter"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none">
          <option value="">全部类型</option>
          <option value="PAYMENT_IN">收款</option>
          <option value="PAYMENT_OUT">付款</option>
        </select>
        <select v-model="statusFilter"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none">
          <option value="">全部状态</option>
          <option value="DRAFT">草稿</option>
          <option value="CONFIRMED">已确认</option>
          <option value="CANCELLED">已作废</option>
        </select>
        <button @click="handleSearch" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">搜索</button>
      </div>
      <button @click="showForm = true; resetForm()" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">+ 新建收付款</button>
    </div>

    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">编号</th>
            <th class="px-4 py-3 text-left font-medium">日期</th>
            <th class="px-4 py-3 text-center font-medium">类型</th>
            <th class="px-4 py-3 text-left font-medium">客户/供应商</th>
            <th class="px-4 py-3 text-left font-medium">方式</th>
            <th class="px-4 py-3 text-right font-medium">金额</th>
            <th class="px-4 py-3 text-center font-medium">状态</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in table.state.list" :key="item.id" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3 font-mono text-[var(--color-primary)]">{{ item.paymentNo }}</td>
            <td class="px-4 py-3">{{ formatDate(item.billDate) }}</td>
            <td class="px-4 py-3 text-center">
              <span :class="item.paymentType === 'PAYMENT_IN' ? 'text-[var(--color-success)]' : 'text-[var(--color-destructive)]'" class="font-medium">
                {{ item.paymentType === 'PAYMENT_IN' ? '收款' : '付款' }}
              </span>
            </td>
            <td class="px-4 py-3">{{ item.customer?.name || item.supplier?.name || '-' }}</td>
            <td class="px-4 py-3">{{ item.paymentMode || '-' }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ formatCurrency(item.totalAmount) }}</td>
            <td class="px-4 py-3 text-center">
              <span :class="paymentStatusClass(item.status)" class="px-2 py-0.5 rounded text-xs font-medium">
                {{ paymentStatusLabel(item.status) }}
              </span>
            </td>
            <td class="px-4 py-3 space-x-2">
              <button v-if="item.status === 'DRAFT'" @click="handleConfirm(item)" class="text-[var(--color-success)] hover:underline">确认</button>
              <button v-if="item.status !== 'CANCELLED'" @click="handleCancel(item)" class="text-[var(--color-destructive)] hover:underline">作废</button>
            </td>
          </tr>
          <tr v-if="table.state.list.length === 0">
            <td colspan="8" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex items-center justify-between text-sm">
      <span class="text-[var(--color-muted-foreground)]">共 {{ table.state.total }} 条</span>
      <div class="flex items-center gap-2">
        <button v-for="p in Math.min(table.state.totalPages, 10)" :key="p" @click="table.handlePageChange(p)"
          :class="['px-3 py-1 rounded', p === table.state.page ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)]']">
          {{ p }}
        </button>
      </div>
    </div>

    <!-- 新建弹窗 -->
    <div v-if="showForm" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showForm = false">
      <div class="bg-[var(--color-card)] rounded-xl p-6 w-[550px] max-h-[80vh] overflow-y-auto">
        <h3 class="text-lg font-semibold mb-4">新建收付款</h3>
        <form @submit.prevent="handleSave" class="space-y-3">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium mb-1">类型 *</label>
              <select v-model="form.paymentType"
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none">
                <option value="PAYMENT_IN">收款</option>
                <option value="PAYMENT_OUT">付款</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">日期 *</label>
              <input v-model="form.billDate" type="date" required
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium mb-1">客户ID</label>
              <input v-model.number="form.customerId" type="number"
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">供应商ID</label>
              <input v-model.number="form.supplierId" type="number"
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium mb-1">金额 *</label>
              <input v-model.number="form.totalAmount" type="number" step="0.01" required
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">付款方式</label>
              <select v-model="form.paymentMode"
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none">
                <option value="CASH">现金</option>
                <option value="TRANSFER">转账</option>
                <option value="CHECK">支票</option>
                <option value="OTHER">其他</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">备注</label>
            <textarea v-model="form.notes" rows="2"
              class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none resize-none" />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="showForm = false" class="px-4 py-2 border border-[var(--color-border)] rounded-lg text-sm">取消</button>
            <button type="submit" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">保存</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useTable } from '@/composables'
import { paymentApi } from '@/api'
import dayjs from 'dayjs'

const keyword = ref('')
const typeFilter = ref('')
const statusFilter = ref('')
const showForm = ref(false)
const table = useTable({ fetchData: paymentApi.list })

const form = reactive({
  paymentType: 'PAYMENT_IN', billDate: dayjs().format('YYYY-MM-DD'),
  customerId: null as number | null, supplierId: null as number | null,
  totalAmount: 0, paymentMode: 'TRANSFER', notes: '',
})

function resetForm() {
  Object.assign(form, { paymentType: 'PAYMENT_IN', billDate: dayjs().format('YYYY-MM-DD'), customerId: null, supplierId: null, totalAmount: 0, paymentMode: 'TRANSFER', notes: '' })
}

const paymentStatusLabel = (s: string) => ({ DRAFT: '草稿', CONFIRMED: '已确认', CANCELLED: '已作废' }[s] || s)
const paymentStatusClass = (s: string) => ({
  'bg-gray-100 text-gray-700': s === 'DRAFT', 'bg-green-100 text-green-700': s === 'CONFIRMED', 'bg-red-100 text-red-700': s === 'CANCELLED',
})
const formatDate = (d: string) => d ? dayjs(d).format('YYYY-MM-DD') : '-'
const formatCurrency = (n: number) => n != null ? `¥${Number(n).toFixed(2)}` : '-'

function handleSearch() { table.handleSearch({ keyword: keyword.value, paymentType: typeFilter.value, status: statusFilter.value }) }

async function handleSave() {
  try {
    await paymentApi.create(form)
    showForm.value = false
    resetForm()
    table.load()
  } catch (e) { console.error('保存失败:', e) }
}

async function handleConfirm(item: any) {
  if (!confirm(`确定确认收付款 ${item.paymentNo}？确认后将更新关联单据已付金额。`)) return
  try { await paymentApi.confirm(item.id, 0); table.load() } catch (e) { console.error(e) }
}

async function handleCancel(item: any) {
  if (!confirm(`确定作废收付款 ${item.paymentNo}？`)) return
  try { await paymentApi.cancel(item.id); table.load() } catch (e) { console.error(e) }
}

onMounted(() => table.load())
</script>
