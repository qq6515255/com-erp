<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Search, X } from 'lucide-vue-next'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { productApi } from '@/services/api'
import ProductSelectDialog from './ProductSelectDialog.vue'

// Props
const props = withDefaults(defineProps<{
  modelValue?: number | number[]
  mode?: 'single' | 'multiple'
  placeholder?: string
  disabled?: boolean
}>(), {
  modelValue: undefined,
  mode: 'single',
  placeholder: '输入商品编码/名称搜索',
  disabled: false,
})

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: number | number[] | undefined]
  'change': [products: Product[]]
}>()

// Types
interface Product {
  id: number
  code: string
  name: string
  spec?: string
  stock?: number
  price?: number
  defaultUnitId?: number
  defaultUnit?: { name: string; shortName: string }
}

// State
const inputKeyword = ref('')
const dialogOpen = ref(false)
const selectedProducts = ref<Product[]>([])
const matchingProduct = ref<Product | null>(null)
const loading = ref(false)

// Computed
const isMultiple = computed(() => props.mode === 'multiple')
const displayText = computed(() => {
  if (isMultiple.value) {
    if (selectedProducts.value.length === 0) return ''
    return `已选 ${selectedProducts.value.length} 件商品`
  }
  const product = selectedProducts.value[0]
  if (!product) return ''
  return `${product.code} - ${product.name}`
})

// Methods
async function handleInputChange() {
  if (!inputKeyword.value.trim()) {
    matchingProduct.value = null
    return
  }

  loading.value = true
  try {
    const res = await productApi.list({
      keyword: inputKeyword.value.trim(),
      pageSize: 1,
      status: true,
    })
    if (res.code === 0 && res.data?.list?.length > 0) {
      matchingProduct.value = res.data.list[0]
    } else {
      matchingProduct.value = null
    }
  } catch {
    matchingProduct.value = null
  } finally {
    loading.value = false
  }
}

async function handleEnter() {
  if (!inputKeyword.value.trim()) {
    openDialog()
    return
  }

  await handleInputChange()

  if (matchingProduct.value) {
    // 找到匹配商品，直接选中
    if (isMultiple.value) {
      // 多选模式：添加到已选列表
      if (!selectedProducts.value.find(p => p.id === matchingProduct.value!.id)) {
        selectedProducts.value.push(matchingProduct.value!)
        emit('update:modelValue', selectedProducts.value.map(p => p.id))
        emit('change', selectedProducts.value)
      }
    } else {
      // 单选模式：替换选中
      selectedProducts.value = [matchingProduct.value!]
      emit('update:modelValue', matchingProduct.value!.id)
      emit('change', selectedProducts.value)
    }
    inputKeyword.value = ''
    matchingProduct.value = null
  } else {
    // 没有匹配，打开弹窗
    openDialog()
  }
}

function openDialog() {
  dialogOpen.value = true
}

function handleDialogSelect(products: Product[]) {
  if (isMultiple.value) {
    // 多选模式：合并已选
    const existingIds = selectedProducts.value.map(p => p.id)
    for (const product of products) {
      if (!existingIds.includes(product.id)) {
        selectedProducts.value.push(product)
      }
    }
    emit('update:modelValue', selectedProducts.value.map(p => p.id))
  } else {
    // 单选模式：替换
    selectedProducts.value = products
    emit('update:modelValue', products[0]?.id)
  }
  emit('change', selectedProducts.value)
}

function removeProduct(id: number) {
  selectedProducts.value = selectedProducts.value.filter(p => p.id !== id)
  if (isMultiple.value) {
    emit('update:modelValue', selectedProducts.value.map(p => p.id))
  } else {
    emit('update:modelValue', undefined)
  }
  emit('change', selectedProducts.value)
}

function clearAll() {
  selectedProducts.value = []
  emit('update:modelValue', isMultiple.value ? [] : undefined)
  emit('change', [])
}

// Watch
watch(() => props.modelValue, async (newVal) => {
  if (!newVal || (Array.isArray(newVal) && newVal.length === 0)) {
    selectedProducts.value = []
    return
  }

  // 根据 modelValue 加载商品详情
  const ids = Array.isArray(newVal) ? newVal : [newVal]
  if (ids.length > 0 && selectedProducts.value.length === 0) {
    try {
      const res = await productApi.list({ pageSize: 9999, status: true })
      if (res.code === 0 && res.data?.list) {
        selectedProducts.value = res.data.list.filter((p: Product) => ids.includes(p.id))
      }
    } catch {
      // ignore
    }
  }
}, { immediate: true })
</script>

<template>
  <div class="space-y-2">
    <!-- 输入框 -->
    <div class="flex gap-2">
      <div class="relative flex-1">
        <Input
          v-model="inputKeyword"
          :placeholder="placeholder"
          :disabled="disabled"
          @keyup.enter="handleEnter"
        />
        <!-- 匹配提示 -->
        <div
          v-if="matchingProduct && inputKeyword"
          class="absolute left-0 right-0 top-full mt-1 p-2 bg-popover border rounded-md shadow-sm text-sm z-10"
        >
          <span class="text-muted-foreground">按 Enter 选择：</span>
          <span class="font-medium">{{ matchingProduct.code }} - {{ matchingProduct.name }}</span>
        </div>
      </div>
      <Button variant="outline" :disabled="disabled" @click="openDialog">
        <Search class="h-4 w-4" />
      </Button>
    </div>

    <!-- 已选商品展示（多选模式） -->
    <div v-if="isMultiple && selectedProducts.length > 0" class="flex flex-wrap gap-1">
      <Badge
        v-for="product in selectedProducts"
        :key="product.id"
        variant="secondary"
        class="pr-1"
      >
        {{ product.code }} - {{ product.name }}
        <button
          type="button"
          class="ml-1 hover:text-destructive"
          @click="removeProduct(product.id)"
        >
          <X class="h-3 w-3" />
        </button>
      </Badge>
      <Button
        v-if="selectedProducts.length > 1"
        variant="ghost"
        size="sm"
        class="h-6 text-xs text-muted-foreground"
        @click="clearAll"
      >
        清空全部
      </Button>
    </div>

    <!-- 已选商品展示（单选模式） -->
    <div v-if="!isMultiple && selectedProducts.length > 0" class="flex items-center gap-2 text-sm">
      <span class="text-muted-foreground">已选：</span>
      <Badge variant="secondary" class="pr-1">
        {{ displayText }}
        <button
          type="button"
          class="ml-1 hover:text-destructive"
          @click="clearAll"
        >
          <X class="h-3 w-3" />
        </button>
      </Badge>
    </div>

    <!-- 商品选择弹窗 -->
    <ProductSelectDialog
      v-model:open="dialogOpen"
      :mode="mode"
      :model-value="modelValue"
      @select="handleDialogSelect"
    />
  </div>
</template>
