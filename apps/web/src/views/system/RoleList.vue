<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">角色管理</h2>
      <button @click="showForm = true; resetForm()" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">+ 新建角色</button>
    </div>

    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">编码</th>
            <th class="px-4 py-3 text-left font-medium">名称</th>
            <th class="px-4 py-3 text-left font-medium">描述</th>
            <th class="px-4 py-3 text-center font-medium">用户数</th>
            <th class="px-4 py-3 text-left font-medium">权限</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in table.state.list" :key="item.id" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3 font-mono">{{ item.code }}</td>
            <td class="px-4 py-3">{{ item.name }}</td>
            <td class="px-4 py-3 text-[var(--color-muted-foreground)]">{{ item.description || '-' }}</td>
            <td class="px-4 py-3 text-center">{{ item.userCount || 0 }}</td>
            <td class="px-4 py-3">
              <div class="flex flex-wrap gap-1">
                <span v-for="p in (item.permissions || []).slice(0, 5)" :key="p.id" class="px-1.5 py-0.5 bg-[var(--color-muted)] rounded text-xs">
                  {{ p.name }}
                </span>
                <span v-if="(item.permissions || []).length > 5" class="text-xs text-[var(--color-muted-foreground)]">
                  +{{ item.permissions.length - 5 }}
                </span>
              </div>
            </td>
            <td class="px-4 py-3 space-x-2">
              <button @click="editItem(item)" class="text-[var(--color-primary)] hover:underline">编辑</button>
              <button @click="handleDelete(item)" class="text-[var(--color-destructive)] hover:underline">删除</button>
            </td>
          </tr>
          <tr v-if="table.state.list.length === 0">
            <td colspan="6" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">暂无数据</td>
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

    <!-- 新建/编辑弹窗 -->
    <div v-if="showForm" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showForm = false">
      <div class="bg-[var(--color-card)] rounded-xl p-6 w-[600px] max-h-[80vh] overflow-y-auto">
        <h3 class="text-lg font-semibold mb-4">{{ editingId ? '编辑角色' : '新建角色' }}</h3>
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
            <label class="block text-sm font-medium mb-1">描述</label>
            <input v-model="form.description"
              class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">权限分配</label>
            <div class="max-h-60 overflow-y-auto border border-[var(--color-border)] rounded-lg p-3 space-y-2">
              <div v-for="module in groupedPermissions" :key="module.name">
                <div class="font-medium text-sm mb-1 text-[var(--color-foreground)]">{{ moduleLabel(module.name) }}</div>
                <div class="flex flex-wrap gap-2 pl-2">
                  <label v-for="p in module.items" :key="p.id" class="flex items-center gap-1 text-xs">
                    <input type="checkbox" :value="p.id" v-model="form.permissionIds" class="rounded" />
                    {{ p.name }}
                  </label>
                </div>
              </div>
            </div>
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
import { ref, reactive, computed, onMounted } from 'vue'
import { useTable } from '@/composables'
import { roleApi } from '@/api'

const showForm = ref(false)
const editingId = ref<number | null>(null)
const allPermissions = ref<any[]>([])
const table = useTable({ fetchData: roleApi.list })

const form = reactive({
  code: '', name: '', description: '', sortOrder: 0, permissionIds: [] as number[],
})

function resetForm() {
  Object.assign(form, { code: '', name: '', description: '', sortOrder: 0, permissionIds: [] })
  editingId.value = null
}

const moduleLabels: Record<string, string> = {
  product: '商品', customer: '客户', supplier: '供应商', bill: '单据',
  finance: '财务', report: '报表', system: '系统',
}
const moduleLabel = (m: string) => moduleLabels[m] || m

const groupedPermissions = computed(() => {
  const groups: Record<string, any[]> = {}
  for (const p of allPermissions.value) {
    if (!groups[p.module]) groups[p.module] = []
    groups[p.module].push(p)
  }
  return Object.entries(groups).map(([name, items]) => ({ name, items }))
})

function editItem(item: any) {
  editingId.value = item.id
  Object.assign(form, {
    code: item.code, name: item.name, description: item.description || '', sortOrder: item.sortOrder || 0,
    permissionIds: (item.permissions || []).map((p: any) => p.id),
  })
  showForm.value = true
}

async function handleSave() {
  try {
    if (editingId.value) {
      await roleApi.update(editingId.value, form)
    } else {
      await roleApi.create(form)
    }
    showForm.value = false
    resetForm()
    table.load()
  } catch (e) { console.error('保存失败:', e) }
}

async function handleDelete(item: any) {
  if (!confirm(`确定要删除角色「${item.name}」吗？`)) return
  try { await roleApi.delete(item.id); table.load() } catch (e) { console.error(e) }
}

async function loadPermissions() {
  try {
    const res = await roleApi.permissions()
    allPermissions.value = Array.isArray(res) ? res : (res as any).data || []
  } catch (e) { console.error(e) }
}

onMounted(() => { table.load(); loadPermissions() })
</script>
