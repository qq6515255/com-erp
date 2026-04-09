<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <input v-model="keyword" placeholder="搜索客户编码/名称/电话"
          class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm w-64 focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
          @keyup.enter="handleSearch" />
        <button @click="handleSearch" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">搜索</button>
      </div>
      <button @click="showForm = true" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">+ 新建客户</button>
    </div>

    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">编码</th>
            <th class="px-4 py-3 text-left font-medium">名称</th>
            <th class="px-4 py-3 text-left font-medium">联系人</th>
            <th class="px-4 py-3 text-left font-medium">电话</th>
            <th class="px-4 py-3 text-left font-medium">等级</th>
            <th class="px-4 py-3 text-left font-medium">账期(天)</th>
            <th class="px-4 py-3 text-left font-medium">状态</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in table.state.list" :key="item.id" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3 font-mono">{{ item.code }}</td>
            <td class="px-4 py-3">{{ item.name }}</td>
            <td class="px-4 py-3">{{ item.contactPerson || '-' }}</td>
            <td class="px-4 py-3">{{ item.phone || item.mobile || '-' }}</td>
            <td class="px-4 py-3">{{ item.level }}</td>
            <td class="px-4 py-3">{{ item.paymentDays }}</td>
            <td class="px-4 py-3">
              <span :class="item.status ? 'text-[var(--color-success)]' : 'text-[var(--color-destructive)]'">
                {{ item.status ? '启用' : '停用' }}
              </span>
            </td>
            <td class="px-4 py-3 space-x-2">
              <button @click="editItem(item)" class="text-[var(--color-primary)] hover:underline">编辑</button>
              <button @click="handleDelete(item)" class="text-[var(--color-destructive)] hover:underline">删除</button>
            </td>
          </tr>
          <tr v-if="table.state.list.length === 0">
            <td colspan="8" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分页 -->
    <div class="flex items-center justify-between text-sm">
      <span class="text-[var(--color-muted-foreground)]">共 {{ table.state.total }} 条</span>
      <div class="flex items-center gap-2">
        <button v-for="p in Math.min(table.state.totalPages, 10)" :key="p" @click="table.handlePageChange(p)"
          :class="['px-3 py-1 rounded text-sm', p === table.state.page ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)] hover:bg-[var(--color-muted)]']">
          {{ p }}
        </button>
      </div>
    </div>

    <!-- 新建/编辑弹窗 -->
    <div v-if="showForm" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showForm = false">
      <div class="bg-[var(--color-card)] rounded-xl p-6 w-[500px] max-h-[80vh] overflow-y-auto">
        <h3 class="text-lg font-semibold mb-4">{{ editingId ? '编辑客户' : '新建客户' }}</h3>
        <form @submit.prevent="handleSave" class="space-y-3">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium mb-1">编码 *</label>
              <input v-model="form.code" required :disabled="!!editingId"
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">名称 *</label>
              <input v-model="form.name" required
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium mb-1">联系人</label>
              <input v-model="form.contactPerson"
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">电话</label>
              <input v-model="form.phone"
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">地址</label>
            <input v-model="form.address"
              class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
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
import { customerApi } from '@/api'

const keyword = ref('')
const showForm = ref(false)
const editingId = ref<number | null>(null)

const table = useTable({ fetchData: customerApi.list })

const form = reactive({
  code: '', name: '', contactPerson: '', phone: '', mobile: '',
  address: '', area: '', paymentDays: 0, notes: '',
})

function resetForm() {
  Object.assign(form, { code: '', name: '', contactPerson: '', phone: '', mobile: '', address: '', area: '', paymentDays: 0, notes: '' })
  editingId.value = null
}

function editItem(item: any) {
  editingId.value = item.id
  Object.assign(form, { code: item.code, name: item.name, contactPerson: item.contactPerson || '', phone: item.phone || '', mobile: item.mobile || '', address: item.address || '', area: item.area || '', paymentDays: item.paymentDays, notes: item.notes || '' })
  showForm.value = true
}

function handleSearch() { table.handleSearch({ keyword: keyword.value }) }
function resetSearch() { keyword.value = ''; table.resetSearch() }

async function handleSave() {
  try {
    if (editingId.value) {
      await customerApi.update(editingId.value, form)
    } else {
      await customerApi.create(form)
    }
    showForm.value = false
    resetForm()
    table.load()
  } catch (e) { console.error('保存失败:', e) }
}

async function handleDelete(item: any) {
  if (!confirm(`确定要删除客户「${item.name}」吗？`)) return
  try {
    await customerApi.delete(item.id)
    table.load()
  } catch (e) { console.error('删除失败:', e) }
}

onMounted(() => table.load())
</script>
