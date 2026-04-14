<script setup lang="ts">
/**
 * 商品选择器组件
 * 支持输入搜索、弹窗选择、键盘操作、自动填充
 */
import { ref, computed, watch } from 'vue'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, X } from 'lucide-vue-next'
import ProductSelectDialog from './ProductSelectDialog.vue'

interface Product {
  id: number
  code: string
  name: string
  barcode?: string
  spec?: string
  defaultUnitId?: number
  defaultUnit?: { id: number; name: string; shortName?: string }
  prices?: Array<{ priceType: string; price: number }>
  categoryId?: number
  categoryName?: string
}

interface Props {
  modelValue?: string
  products?: Product[]
  warehouses?: any[]
  priceType?: 'RETAIL' | 'WHOLESALE' | 'MEMBER' | 'VIP'
  disabled?: boolean
  placeholder?: string
}

interface Emits {
  (e: 'update:modelValue', productId: string): void
  (e: 'change', product: Product): void
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  products: () => [],
  warehouses: () => [],
  priceType: 'RETAIL',
  disabled: false,
  placeholder: '输入编码/名称/条码搜索',
})

const emit = defineEmits<Emits>()

// 状态
const searchText = ref('')
const dialogOpen = ref(false)

// 显示文本
const displayText = computed(() => {
  if (!props.modelValue) return ''
  const product = props.products.find(p => String(p.id) === props.modelValue)
  return product ? `${product.code} - ${product.name}` : ''
})

// 根据搜索文本查找商品
function findProductBySearch(text: string): Product | undefined {
  if (!text.trim()) return undefined
  const searchLower = text.trim().toLowerCase()
  return props.products.find(p =>
    p.code.toLowerCase() === searchLower ||
    p.name.toLowerCase().includes(searchLower) ||
    (p.barcode && p.barcode.toLowerCase() === searchLower)
  )
}

// 处理输入
function handleInput(value: string) {
  searchText.value = value

  // 如果输入内容匹配商品编码/条码，自动选择
  if (value.trim()) {
    const product = findProductBySearch(value)
    if (product) {
      selectProduct(product)
    }
  }
}

// 处理键盘事件
function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    const product = findProductBySearch(searchText.value)
    if (product) {
      selectProduct(product)
    } else {
      // 打开弹窗进行搜索
      dialogOpen.value = true
    }
  } else if (event.key === 'Tab') {
    // Tab 键正常切换，不阻止默认行为
  } else if (event.key === 'Escape') {
    // ESC 清空输入
    if (searchText.value) {
      searchText.value = ''
    } else if (props.modelValue) {
      clearSelection()
    }
  }
}

// 处理聚焦
function handleFocus() {
  if (props.modelValue) {
    searchText.value = ''
  }
}

// 处理失焦
function handleBlur() {
  // 延迟清空，避免点击搜索按钮时被清空
  setTimeout(() => {
    searchText.value = ''
  }, 200)
}

// 打开弹窗
function openDialog() {
  if (props.disabled) return
  dialogOpen.value = true
}

// 选择商品
function selectProduct(product: Product) {
  emit('update:modelValue', String(product.id))
  emit('change', product)
  searchText.value = ''
  dialogOpen.value = false
}

// 清空选择
function clearSelection() {
  emit('update:modelValue', '')
  searchText.value = ''
}

// 弹窗选择回调
function handleDialogSelect(product: Product) {
  selectProduct(product)
}

// 同步 modelValue 变化
watch(
  () => props.modelValue,
  (newVal) => {
    if (!newVal) {
      searchText.value = ''
    }
  }
)
</script>

<template>
  <div class="flex items-center gap-1">
    <!-- 输入框 -->
    <div class="relative flex-1">
      <Input
        :value="modelValue ? displayText : searchText"
        :placeholder="placeholder"
        :disabled="disabled"
        class="pr-8"
        @input="handleInput(($event.target as HTMLInputElement).value)"
        @keydown="handleKeydown"
        @focus="handleFocus"
        @blur="handleBlur"
      />
      <!-- 清空按钮 -->
      <Button
        v-if="modelValue && !disabled"
        variant="ghost"
        size="sm"
        class="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 p-0 opacity-60 hover:opacity-100"
        @click="clearSelection"
      >
        <X class="h-3 w-3" />
      </Button>
    </div>

    <!-- 搜索按钮 -->
    <Button
      variant="outline"
      size="icon"
      :disabled="disabled"
      class="shrink-0"
      @click="openDialog"
    >
      <Search class="h-4 w-4" />
    </Button>

    <!-- 商品选择弹窗 -->
    <ProductSelectDialog
      v-model:open="dialogOpen"
      :products="products"
      :warehouses="warehouses"
      :price-type="priceType"
      :initial-search="searchText"
      @select="handleDialogSelect"
    />
  </div>
</template>
