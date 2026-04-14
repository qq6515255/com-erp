<script setup lang="ts">
/**
 * 商品选择弹窗组件
 * 支持分页、搜索、分类筛选
 */
import { ref, computed, watch } from 'vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Search, Package, Loader2 } from 'lucide-vue-next'
import { productApi } from '@/api'
import { toast } from 'vue-sonner'
import DataPagination from '@/components/common/DataPagination.vue'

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
  stockQty?: number
}

interface Props {
  open: boolean
  products?: Product[]
  warehouses?: any[]
  priceType?: 'RETAIL' | 'WHOLESALE' | 'MEMBER' | 'VIP'
  initialSearch?: string
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (e: 'select', product: Product): void
}

const props = withDefaults(defineProps<Props>(), {
  products: () => [],
  warehouses: () => [],
  priceType: 'RETAIL',
  initialSearch: '',
})

const emit = defineEmits<Emits>()

// 搜索状态
const searchText = ref('')
const categoryId = ref<string | undefined>(undefined)
const loading = ref(false)

// 分页状态
const currentPage = ref(1)
const pageSize = ref(10)

// 服务端数据（当 products 为空时使用）
const serverProducts = ref<Product[]>([])
const totalCount = ref(0)

// 是否使用服务端数据
const useServerData = computed(() => props.products.length === 0)

// 分类选项
const categoryOptions = computed(() => {
  const categories = new Map<number, string>()
  const sourceList = useServerData.value ? serverProducts.value : props.products
  for (const p of sourceList) {
    if (p.categoryId && p.categoryName) {
      categories.set(p.categoryId, p.categoryName)
    }
  }
  return Array.from(categories.entries()).map(([id, name]) => ({ id, name }))
})

// 过滤后的商品列表
const filteredProducts = computed(() => {
  let list = useServerData.value ? serverProducts.value : props.products

  // 客户端过滤（仅当使用本地数据时）
  if (!useServerData.value && searchText.value.trim()) {
    const searchLower = searchText.value.trim().toLowerCase()
    list = list.filter(p =>
      p.code.toLowerCase().includes(searchLower) ||
      p.name.toLowerCase().includes(searchLower) ||
      (p.barcode && p.barcode.toLowerCase().includes(searchLower))
    )
  }

  // 分类过滤
  if (categoryId.value) {
    list = list.filter(p => String(p.categoryId) === categoryId.value)
  }

  return list
})

// 分页后的商品列表
const pagedProducts = computed(() => {
  if (useServerData.value) {
    return filteredProducts.value
  }
  const start = (currentPage.value - 1) * pageSize.value
  return filteredProducts.value.slice(start, start + pageSize.value)
})

// 总页数
const totalPages = computed(() => {
  if (useServerData.value) {
    return Math.ceil(totalCount.value / pageSize.value)
  }
  return Math.ceil(filteredProducts.value.length / pageSize.value)
})

// 获取价格
function getPrice(product: Product): number {
  if (!product.prices || product.prices.length === 0) return 0
  const priceInfo = product.prices.find(p => p.priceType === props.priceType)
  return priceInfo?.price || product.prices[0]?.price || 0
}

// 获取单位名称
function getUnitName(product: Product): string {
  return product.defaultUnit?.shortName || product.defaultUnit?.name || ''
}

// 加载服务端数据
async function loadServerData() {
  if (!useServerData.value) return

  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      status: true,
    }
    if (searchText.value.trim()) {
      params.search = searchText.value.trim()
    }
    if (categoryId.value) {
      params.categoryId = categoryId.value
    }

    const res = await productApi.list(params)
    serverProducts.value = (res as any).data?.list || (res as any).list || []
    totalCount.value = (res as any).data?.total || (res as any).total || 0
  } catch (err: any) {
    toast.error('加载商品失败', { description: err.message })
  } finally {
    loading.value = false
  }
}

// 搜索防抖
let searchTimer: ReturnType<typeof setTimeout> | null = null
function debouncedSearch() {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    currentPage.value = 1
    if (useServerData.value) {
      loadServerData()
    }
  }, 300)
}

// 选择商品
function handleSelect(product: Product) {
  emit('select', product)
}

// 双击选择
function handleDoubleClick(product: Product) {
  handleSelect(product)
}

// 关闭弹窗
function handleClose() {
  emit('update:open', false)
}

// 分页变化
function handlePageChange(page: number) {
  currentPage.value = page
  if (useServerData.value) {
    loadServerData()
  }
}

// 监听弹窗打开
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      // 初始化搜索文本
      if (props.initialSearch) {
        searchText.value = props.initialSearch
      }
      // 加载数据
      if (useServerData.value) {
        loadServerData()
      }
    } else {
      // 重置状态
      searchText.value = ''
      categoryId.value = undefined
      currentPage.value = 1
    }
  }
)

// 监听搜索文本变化
watch(searchText, () => {
  debouncedSearch()
})

// 监听分类变化
watch(categoryId, () => {
  currentPage.value = 1
  if (useServerData.value) {
    loadServerData()
  }
})
</script>

<template>
  <Dialog :open="open" @update:open="handleClose">
    <DialogContent class="max-w-4xl max-h-[80vh] flex flex-col">
      <DialogHeader>
        <DialogTitle class="flex items-center gap-2">
          <Package class="h-5 w-5" />
          选择商品
        </DialogTitle>
      </DialogHeader>

      <!-- 搜索栏 -->
      <div class="flex items-center gap-3 py-2">
        <div class="flex-1 relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            v-model="searchText"
            placeholder="输入编码/名称/条码搜索..."
            class="pl-9"
          />
        </div>
        <Select v-model="categoryId">
          <SelectTrigger class="w-40">
            <SelectValue placeholder="全部分类" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="undefined">全部分类</SelectItem>
            <SelectItem
              v-for="cat in categoryOptions"
              :key="cat.id"
              :value="String(cat.id)"
            >
              {{ cat.name }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <!-- 商品列表 -->
      <div class="flex-1 overflow-auto border rounded-md">
        <div v-if="loading" class="flex items-center justify-center py-20">
          <Loader2 class="h-6 w-6 animate-spin text-muted-foreground" />
          <span class="ml-2 text-muted-foreground">加载中...</span>
        </div>

        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-24">编码</TableHead>
              <TableHead class="w-32">条码</TableHead>
              <TableHead>名称</TableHead>
              <TableHead class="w-20">规格</TableHead>
              <TableHead class="w-16">单位</TableHead>
              <TableHead class="w-24 text-right">单价</TableHead>
              <TableHead class="w-20 text-right">库存</TableHead>
              <TableHead class="w-16 text-center">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow
              v-for="product in pagedProducts"
              :key="product.id"
              class="cursor-pointer hover:bg-accent"
              @dblclick="handleDoubleClick(product)"
            >
              <TableCell class="font-mono text-sm">{{ product.code }}</TableCell>
              <TableCell class="text-muted-foreground text-sm">{{ product.barcode || '-' }}</TableCell>
              <TableCell class="font-medium">{{ product.name }}</TableCell>
              <TableCell class="text-muted-foreground text-sm">{{ product.spec || '-' }}</TableCell>
              <TableCell class="text-sm">{{ getUnitName(product) }}</TableCell>
              <TableCell class="text-right font-mono">{{ getPrice(product).toFixed(2) }}</TableCell>
              <TableCell class="text-right font-mono text-sm">
                {{ product.stockQty !== undefined ? product.stockQty : '-' }}
              </TableCell>
              <TableCell class="text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  @click.stop="handleSelect(product)"
                >
                  选择
                </Button>
              </TableCell>
            </TableRow>

            <TableRow v-if="pagedProducts.length === 0">
              <TableCell colspan="8" class="text-center py-10 text-muted-foreground">
                {{ searchText || categoryId ? '未找到匹配的商品' : '暂无商品数据' }}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <!-- 分页 -->
      <DataPagination
        v-if="!loading && (filteredProducts.length > 0 || totalCount > 0)"
        :page="currentPage"
        :total-pages="totalPages"
        :total="useServerData ? totalCount : filteredProducts.length"
        @page-change="handlePageChange"
      />
    </DialogContent>
  </Dialog>
</template>
