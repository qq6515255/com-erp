<template>
  <div class="max-w-3xl mx-auto space-y-6">
    <h2 class="text-lg font-semibold">{{ isEdit ? '编辑商品' : '新建商品' }}</h2>

    <form @submit.prevent="handleSubmit" class="space-y-4 p-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">商品编码 <span class="text-[var(--color-destructive)]">*</span></label>
          <input v-model="form.code" required :disabled="isEdit"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm focus:ring-2 focus:ring-[var(--color-primary)] outline-none disabled:opacity-50" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">商品名称 <span class="text-[var(--color-destructive)]">*</span></label>
          <input v-model="form.name" required
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">简称</label>
          <input v-model="form.shortName"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">规格</label>
          <input v-model="form.spec"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">型号</label>
          <input v-model="form.model"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">条码</label>
          <input v-model="form.barcode"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">产地</label>
          <input v-model="form.origin"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">最低库存</label>
          <input v-model.number="form.minStock" type="number" step="0.01"
            class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium mb-1">备注</label>
        <textarea v-model="form.notes" rows="3"
          class="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg bg-[var(--color-background)] text-sm focus:ring-2 focus:ring-[var(--color-primary)] outline-none resize-none" />
      </div>

      <div class="flex justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
        <router-link to="/products"
          class="px-4 py-2 border border-[var(--color-border)] rounded-lg text-sm hover:bg-[var(--color-muted)]">
          取消
        </router-link>
        <button type="submit" :disabled="submitting"
          class="px-6 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-hover)] disabled:opacity-50">
          {{ submitting ? '提交中...' : '保存' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { productApi } from '@/api'

const route = useRoute()
const router = useRouter()
const isEdit = computed(() => !!route.params.id)
const submitting = ref(false)

const form = reactive({
  code: '',
  name: '',
  shortName: '',
  spec: '',
  model: '',
  origin: '',
  barcode: '',
  minStock: 0,
  notes: '',
})

async function loadProduct(id: number) {
  try {
    const res = await productApi.detail(id)
    const data = res.data || res
    Object.assign(form, {
      code: data.code,
      name: data.name,
      shortName: data.shortName || '',
      spec: data.spec || '',
      model: data.model || '',
      origin: data.origin || '',
      barcode: data.barcode || '',
      minStock: data.minStock || 0,
      notes: data.notes || '',
    })
  } catch (e) {
    console.error('加载商品失败:', e)
  }
}

async function handleSubmit() {
  submitting.value = true
  try {
    if (isEdit.value) {
      await productApi.update(Number(route.params.id), form)
    } else {
      await productApi.create(form)
    }
    router.push('/products')
  } catch (e) {
    console.error('保存失败:', e)
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  if (isEdit.value) {
    loadProduct(Number(route.params.id))
  }
})
</script>
