<script setup lang="ts">
/**
 * DataPagination - 通用分页组件
 * 封装 shadcn Pagination，与 useTable composable 无缝对接
 * 支持移动端简化显示
 *
 * 用法：
 * <DataPagination :total="table.state.total" :page="table.state.page"
 *   :total-pages="table.state.totalPages" @page-change="table.handlePageChange" />
 */
import { computed } from 'vue'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Button } from '@/components/ui/button'
import { useResponsive } from '@/composables'

const props = withDefaults(defineProps<{
  total: number
  page: number
  totalPages: number
  pageSize?: number
  showTotal?: boolean
}>(), {
  pageSize: 20,
  showTotal: true,
})

const emit = defineEmits<{
  (e: 'page-change', page: number): void
}>()

const { isMobile } = useResponsive()

// 移动端简化：只显示当前页/总页数
const pageText = computed(() => `${props.page} / ${props.totalPages}`)

function handlePrevious() {
  if (props.page > 1) {
    emit('page-change', props.page - 1)
  }
}

function handleNext() {
  if (props.page < props.totalPages) {
    emit('page-change', props.page + 1)
  }
}

function handlePageClick(page: number) {
  emit('page-change', page)
}

/**
 * 计算可见的页码列表
 * 策略：始终显示首尾页，当前页前后各显示1个兄弟页
 * 超出范围用省略号替代
 */
function getVisiblePages(): (number | 'ellipsis')[] {
  const pages: (number | 'ellipsis')[] = []
  const total = props.totalPages
  const current = props.page

  if (total <= 7) {
    // 总页数 ≤ 7 时全部显示
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
    return pages
  }

  // 始终显示第一页
  pages.push(1)

  // 计算当前页前后的范围
  const rangeStart = Math.max(2, current - 1)
  const rangeEnd = Math.min(total - 1, current + 1)

  // 左侧省略号
  if (rangeStart > 2) {
    pages.push('ellipsis')
  }

  // 中间页码
  for (let i = rangeStart; i <= rangeEnd; i++) {
    pages.push(i)
  }

  // 右侧省略号
  if (rangeEnd < total - 1) {
    pages.push('ellipsis')
  }

  // 始终显示最后一页
  pages.push(total)

  return pages
}
</script>

<template>
  <div class="flex items-center justify-between text-sm">
    <span v-if="showTotal" class="text-muted-foreground text-xs sm:text-sm">
      共 {{ total }} 条
    </span>

    <!-- 移动端简化分页 -->
    <div v-if="isMobile" class="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        :disabled="page <= 1"
        @click="handlePrevious"
        class="h-8 px-3"
      >
        上一页
      </Button>
      <span class="text-sm font-medium min-w-12 text-center">{{ pageText }}</span>
      <Button
        variant="outline"
        size="sm"
        :disabled="page >= totalPages"
        @click="handleNext"
        class="h-8 px-3"
      >
        下一页
      </Button>
    </div>

    <!-- 桌面端完整分页 -->
    <Pagination
      v-else
      :page="page"
      :total="totalPages"
      :items-per-page="pageSize"
      :sibling-count="1"
      @update:page="handlePageClick"
    >
      <PaginationContent>
        <PaginationPrevious @click="handlePrevious"
          :class="{ 'pointer-events-none opacity-50': page <= 1 }" />
        <template v-for="(p, idx) in getVisiblePages()" :key="idx">
          <PaginationEllipsis v-if="p === 'ellipsis'" />
          <PaginationItem v-else :value="p" as-child>
            <Button
              variant="outline"
              size="icon"
              class="h-9 w-9"
              :class="p === page && 'bg-primary text-primary-foreground hover:bg-primary/90 border-primary'"
              @click="handlePageClick(p as number)"
            >
              {{ p }}
            </Button>
          </PaginationItem>
        </template>
        <PaginationNext @click="handleNext"
          :class="{ 'pointer-events-none opacity-50': page >= totalPages }" />
      </PaginationContent>
    </Pagination>
  </div>
</template>
