<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Search, Check, X } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { productApi } from '@/services/api'

// Props
const props = withDefaults(defineProps<{
  open: boolean
  mode?: 'single' | 'multiple'
  modelValue?: number | number[]
}>(), {
  open: false,
  mode: 'single',
  modelValue: undefined,
})

// Emits
const emit = defineEmits<{
  'update:open': [value: boolean]
  'update:modelValue': [value: number | number[]]
  'select': [products: Product[]]
  'cancel': []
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
const searchKeyword = ref('')
const products = ref<Product[]>([])
const selectedIds = ref<number[]>([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)

// Computed
const isMultiple = computed(() => props.mode === 'multiple')
const selectedCount = computed(() => selectedIds.value.length)
const selectedProducts = computed(() =>
  products.value.filter(p => selectedIds.value.includes(p.id)),
)

// 全选状态
const isAllSelected = computed(() => {
  if (products.value.length === 0) return false
  return products.value.every(p => selectedIds.value.includes(p.id))
})

const isIndeterminate = computed(() => {
  if (products.value.length === 0) return false
  const selectedCount = products.value.filter(p => selectedIds.value.includes(p.id)).length
  return selectedCount > 0 && selectedCount < products.value.length
})

// Methods
async function loadProducts() {
  loading.value = true
  try {
    const res = await productApi.list({
      keyword: searchKeyword.value,
      page: page.value,
      pageSize: pageSize.value,
      status: true,
    })
    if (res.code === 0 && res.data) {
      products.value = res.data.list || []
      total.value = res.data.total || 0
    }
  } catch (error) {
    console.error('加载商品失败:', error)
    toast.error('加载商品失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.value = 1
  loadProducts()
}

function toggleSelection(id: number) {
  const index = selectedIds.value.indexOf(id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
  } else {
    selectedIds.value.push(id)
  }
}

function toggleAll() {
  if (isAllSelected.value) {
    // 取消当前页所有选中
    const currentPageIds = products.value.map(p => p.id)
    selectedIds.value = selectedIds.value.filter(id => !currentPageIds.includes(id))
  } else {
    // 选中当前页所有
    const currentPageIds = products.value.map(p => p.id)
    selectedIds.value = [...new Set([...selectedIds.value, ...currentPageIds])]
  }
}

function handleRowClick(product: Product) {
  if (props.mode === 'single') {
    // 单选模式：直接选中并关闭
    emit('update:modelValue', product.id)
    emit('select', [product])
    emit('update:open', false)
  } else {
    // 多选模式：切换选中状态
    toggleSelection(product.id)
  }
}

function handleConfirm() {
  if (props.mode === 'multiple') {
    if (selectedIds.value.length === 0) {
      toast.warning('请至少选择一个商品')
      return
    }
    emit('update:modelValue', selectedIds.value)
    emit('select', selectedProducts.value)
  }
  emit('update:open', false)
}

function handleCancel() {
  emit('cancel')
  emit('update:open', false)
}

function clearSelection() {
  selectedIds.value = []
}

// Watch
watch(() => props.open, (newVal) => {
  if (newVal) {
    // 打开时加载数据
    loadProducts()
    // 初始化选中状态
    if (props.mode === 'multiple' && Array.isArray(props.modelValue)) {
      selectedIds.value = [...props.modelValue]
    } else if (props.mode === 'single' && typeof props.modelValue === 'number') {
      selectedIds.value = [props.modelValue]
    } else {
      selectedIds.value = []
    }
  }
})
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-w-4xl max-h-[80vh] flex flex-col">
      <DialogHeader>
        <DialogTitle>
          选择商品
          <span v-if="isMultiple && selectedCount > 0" class="text-muted-foreground font-normal text-sm ml-2">
            (已选 {{ selectedCount }} 件)
          </span>
        </DialogTitle>
      </DialogHeader>

      <!-- 搜索栏 -->
      <div class="flex gap-2 pb-4 border-b">
        <div class="relative flex-1">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            v-model="searchKeyword"
            placeholder="搜索商品编码、名称..."
            class="pl-9"
            @keyup.enter="handleSearch"
          />
        </div>
        <Button @click="handleSearch">搜索</Button>
      </div>

      <!-- 商品列表 -->
      <div class="flex-1 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead v-if="isMultiple" class="w-12">
                <Checkbox
                  :model-value="isAllSelected"
                  :indeterminate="isIndeterminate"
                  @update:model-value="toggleAll"
                />
              </TableHead>
              <TableHead>编码</TableHead>
              <TableHead>名称</TableHead>
              <TableHead>规格</TableHead>
              <TableHead class="text-right">库存</TableHead>
              <TableHead class="text-right">单价</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow
              v-for="product in products"
              :key="product.id"
              class="cursor-pointer hover:bg-muted/50"
              @click="handleRowClick(product)"
            >
              <TableCell v-if="isMultiple">
                <Checkbox
                  :model-value="selectedIds.includes(product.id)"
                  @update:model-value.stop="toggleSelection(product.id)"
                  @click.stop
                />
              </TableCell>
              <TableCell class="font-mono">{{ product.code }}</TableCell>
              <TableCell>{{ product.name }}</TableCell>
              <TableCell>{{ product.spec || '-' }}</TableCell>
              <TableCell class="text-right">{{ product.stock ?? '-' }}</TableCell>
              <TableCell class="text-right">{{ product.price ? `¥${product.price.toFixed(2)}` : '-' }}</TableCell>
            </TableRow>
            <TableRow v-if="products.length === 0 && !loading">
              <TableCell :colspan="isMultiple ? 6 : 5" class="h-24 text-center text-muted-foreground">
                暂无商品数据
              </TableCell>
            </TableRow>
            <TableRow v-if="loading">
              <TableCell :colspan="isMultiple ? 6 : 5" class="h-24 text-center text-muted-foreground">
                加载中...
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <!-- 底部操作栏 -->
      <DialogFooter class="border-t pt-4">
        <div v-if="isMultiple" class="flex items-center gap-4 flex-1">
          <span class="text-sm text-muted-foreground">
            已选 <span class="font-semibold text-foreground">{{ selectedCount }}</span> 件商品
          </span>
          <Button v-if="selectedCount > 0" variant="ghost" size="sm" @click="clearSelection">
            <X class="h-4 w-4 mr-1" />
            清空
          </Button>
        </div>
        <div class="flex gap-2">
          <Button variant="outline" @click="handleCancel">取消</Button>
          <Button v-if="isMultiple" :disabled="selectedCount === 0" @click="handleConfirm">
            <Check class="h-4 w-4 mr-1" />
            确认添加
          </Button>
        </div>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
