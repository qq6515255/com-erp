<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">商品分类</h2>
      <button @click="showForm = true; resetForm()" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">+ 新建分类</button>
    </div>

    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">分类名称</th>
            <th class="px-4 py-3 text-center font-medium">排序</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in categories" :key="item.id" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3">{{ item.name }}</td>
            <td class="px-4 py-3 text-center">{{ item.sortOrder || 0 }}</td>
            <td class="px-4 py-3 space-x-2">
              <button @click="editItem(item)" class="text-[var(--color-primary)] hover:underline">编辑</button>
              <button @click="handleDelete(item)" class="text-[var(--color-destructive)] hover:underline">删除</button>
            </td>
          </tr>
          <tr v-if="categories.length === 0">
            <td colspan="3" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 新建/编辑弹窗 -->
    <div v-if="showForm" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showForm = false">
      <div class="bg-[var(--color-card)] rounded-xl p-6 w-[400px]">
        <h3 class="text-lg font-semibold mb-4">{{ editingId ? '编辑分类' : '新建分类' }}</h3>
        <form @submit.prevent="handleSave" class="space-y-3">
          <div>
            <label class="block text-sm font-medium mb-1">分类名称 *</label>
            <input v-model="form.name" required
              class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">排序</label>
            <input v-model.number="form.sortOrder" type="number"
              class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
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
import { categoryApi } from '@/api'

const categories = ref<any[]>([])
const showForm = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({ name: '', sortOrder: 0 })

function resetForm() {
  Object.assign(form, { name: '', sortOrder: 0 })
  editingId.value = null
}

function editItem(item: any) {
  editingId.value = item.id
  Object.assign(form, { name: item.name, sortOrder: item.sortOrder || 0 })
  showForm.value = true
}

async function loadList() {
  try {
    const res = await categoryApi.list()
    categories.value = (res as any).data?.list || (res as any).list || (Array.isArray(res) ? res : [])
  } catch (e) { console.error('加载分类失败:', e) }
}

async function handleSave() {
  try {
    if (editingId.value) {
      await categoryApi.update(editingId.value, form)
    } else {
      await categoryApi.create(form)
    }
    showForm.value = false
    resetForm()
    loadList()
  } catch (e) { console.error('保存失败:', e) }
}

async function handleDelete(item: any) {
  if (!confirm(`确定要删除分类「${item.name}」吗？`)) return
  try {
    await categoryApi.delete(item.id)
    loadList()
  } catch (e) { console.error('删除失败:', e) }
}

onMounted(() => loadList())
</script>
