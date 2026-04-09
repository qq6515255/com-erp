<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">仓库管理</h2>
      <button @click="showForm = true; resetForm()" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">+ 新建仓库</button>
    </div>

    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">编码</th>
            <th class="px-4 py-3 text-left font-medium">名称</th>
            <th class="px-4 py-3 text-left font-medium">地址</th>
            <th class="px-4 py-3 text-center font-medium">状态</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in warehouses" :key="item.id" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3 font-mono">{{ item.code }}</td>
            <td class="px-4 py-3">{{ item.name }}</td>
            <td class="px-4 py-3 text-[var(--color-muted-foreground)]">{{ item.address || '-' }}</td>
            <td class="px-4 py-3 text-center">
              <span :class="item.status ? 'text-[var(--color-success)]' : 'text-[var(--color-destructive)]'">
                {{ item.status ? '启用' : '停用' }}
              </span>
            </td>
            <td class="px-4 py-3 space-x-2">
              <button @click="editItem(item)" class="text-[var(--color-primary)] hover:underline">编辑</button>
            </td>
          </tr>
          <tr v-if="warehouses.length === 0">
            <td colspan="5" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 新建/编辑弹窗 -->
    <div v-if="showForm" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showForm = false">
      <div class="bg-[var(--color-card)] rounded-xl p-6 w-[450px]">
        <h3 class="text-lg font-semibold mb-4">{{ editingId ? '编辑仓库' : '新建仓库' }}</h3>
        <form @submit.prevent="handleSave" class="space-y-3">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium mb-1">编码 *</label>
              <input v-model="form.code" required :disabled="!!editingId"
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none disabled:opacity-50" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">名称 *</label>
              <input v-model="form.name" required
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
import { warehouseApi } from '@/api'

const warehouses = ref<any[]>([])
const showForm = ref(false)
const editingId = ref<number | null>(null)

const form = reactive({ code: '', name: '', address: '', notes: '' })

function resetForm() {
  Object.assign(form, { code: '', name: '', address: '', notes: '' })
  editingId.value = null
}

function editItem(item: any) {
  editingId.value = item.id
  Object.assign(form, { code: item.code, name: item.name, address: item.address || '', notes: item.notes || '' })
  showForm.value = true
}

async function loadList() {
  try {
    const res = await warehouseApi.list()
    warehouses.value = (res as any).data?.list || (res as any).list || (Array.isArray(res) ? res : [])
  } catch (e) { console.error('加载仓库失败:', e) }
}

async function handleSave() {
  try {
    if (editingId.value) {
      await warehouseApi.update(editingId.value, form)
    } else {
      await warehouseApi.create(form)
    }
    showForm.value = false
    resetForm()
    loadList()
  } catch (e) { console.error('保存失败:', e) }
}

onMounted(() => loadList())
</script>
