<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">用户管理</h2>
      <button @click="showForm = true; resetForm()" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">+ 新建用户</button>
    </div>

    <div class="flex items-center gap-3">
      <input v-model="keyword" placeholder="搜索用户名/姓名/电话"
        class="px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm w-64 focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
        @keyup.enter="handleSearch" />
      <button @click="handleSearch" class="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm">搜索</button>
    </div>

    <div class="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-[var(--color-muted)]">
          <tr>
            <th class="px-4 py-3 text-left font-medium">用户名</th>
            <th class="px-4 py-3 text-left font-medium">姓名</th>
            <th class="px-4 py-3 text-left font-medium">电话</th>
            <th class="px-4 py-3 text-left font-medium">角色</th>
            <th class="px-4 py-3 text-center font-medium">状态</th>
            <th class="px-4 py-3 text-left font-medium">最后登录</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in table.state.list" :key="item.id" class="border-t border-[var(--color-border)] hover:bg-[var(--color-muted)]">
            <td class="px-4 py-3 font-mono">{{ item.username }}</td>
            <td class="px-4 py-3">{{ item.realName || '-' }}</td>
            <td class="px-4 py-3">{{ item.phone || '-' }}</td>
            <td class="px-4 py-3">
              <span v-for="ur in item.roles" :key="ur.role?.id" class="px-2 py-0.5 bg-[var(--color-muted)] rounded text-xs mr-1">
                {{ ur.role?.name }}
              </span>
            </td>
            <td class="px-4 py-3 text-center">
              <span :class="item.status ? 'text-[var(--color-success)]' : 'text-[var(--color-destructive)]'">
                {{ item.status ? '启用' : '停用' }}
              </span>
            </td>
            <td class="px-4 py-3 text-[var(--color-muted-foreground)]">{{ formatDate(item.lastLoginAt) }}</td>
            <td class="px-4 py-3 space-x-2">
              <button @click="editItem(item)" class="text-[var(--color-primary)] hover:underline">编辑</button>
              <button @click="handleResetPassword(item)" class="text-[var(--color-warning)] hover:underline">重置密码</button>
              <button @click="handleDelete(item)" class="text-[var(--color-destructive)] hover:underline">删除</button>
            </td>
          </tr>
          <tr v-if="table.state.list.length === 0">
            <td colspan="7" class="px-4 py-8 text-center text-[var(--color-muted-foreground)]">暂无数据</td>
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
      <div class="bg-[var(--color-card)] rounded-xl p-6 w-[500px]">
        <h3 class="text-lg font-semibold mb-4">{{ editingId ? '编辑用户' : '新建用户' }}</h3>
        <form @submit.prevent="handleSave" class="space-y-3">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium mb-1">用户名 *</label>
              <input v-model="form.username" required :disabled="!!editingId"
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none disabled:opacity-50" />
            </div>
            <div v-if="!editingId">
              <label class="block text-sm font-medium mb-1">密码 *</label>
              <input v-model="form.password" type="password" :required="!editingId"
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium mb-1">姓名</label>
              <input v-model="form.realName"
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">电话</label>
              <input v-model="form.phone"
                class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm outline-none" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">角色</label>
            <div class="flex flex-wrap gap-2">
              <label v-for="role in roles" :key="role.id" class="flex items-center gap-1 text-sm">
                <input type="checkbox" :value="role.id" v-model="form.roleIds" class="rounded" />
                {{ role.name }}
              </label>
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
import { ref, reactive, onMounted } from 'vue'
import { useTable } from '@/composables'
import { userApi, roleApi } from '@/api'
import dayjs from 'dayjs'

const keyword = ref('')
const showForm = ref(false)
const editingId = ref<number | null>(null)
const roles = ref<any[]>([])
const table = useTable({ fetchData: userApi.list })

const form = reactive({
  username: '', password: '', realName: '', phone: '', email: '', roleIds: [] as number[],
})

function resetForm() {
  Object.assign(form, { username: '', password: '', realName: '', phone: '', email: '', roleIds: [] })
  editingId.value = null
}

function editItem(item: any) {
  editingId.value = item.id
  Object.assign(form, {
    username: item.username, password: '', realName: item.realName || '', phone: item.phone || '', email: item.email || '',
    roleIds: (item.roles || []).map((r: any) => r.role?.id || r.roleId).filter(Boolean),
  })
  showForm.value = true
}

function handleSearch() { table.handleSearch({ keyword: keyword.value }) }
const formatDate = (d: string) => d ? dayjs(d).format('YYYY-MM-DD HH:mm') : '-'

async function handleSave() {
  try {
    if (editingId.value) {
      await userApi.update(editingId.value, { realName: form.realName, phone: form.phone, email: form.email, roleIds: form.roleIds })
    } else {
      await userApi.create(form)
    }
    showForm.value = false
    resetForm()
    table.load()
  } catch (e) { console.error('保存失败:', e) }
}

async function handleResetPassword(item: any) {
  const newPwd = prompt(`重置用户「${item.realName || item.username}」的密码：`, '123456')
  if (!newPwd) return
  try {
    await userApi.resetPassword(item.id, newPwd)
    alert('密码重置成功')
  } catch (e) { console.error('重置密码失败:', e) }
}

async function handleDelete(item: any) {
  if (!confirm(`确定要删除用户「${item.username}」吗？`)) return
  try { await userApi.delete(item.id); table.load() } catch (e) { console.error(e) }
}

async function loadRoles() {
  try {
    const res = await roleApi.list({ pageSize: 100 })
    roles.value = (res as any).data?.list || (res as any).list || []
  } catch (e) { console.error(e) }
}

onMounted(() => { table.load(); loadRoles() })
</script>
