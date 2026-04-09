import { ref, reactive } from 'vue'
import type { Ref } from 'vue'

interface UseTableOptions {
  fetchData: (params: any) => Promise<any>
  defaultPageSize?: number
}

interface TableState {
  list: any[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  loading: boolean
}

export function useTable(options: UseTableOptions) {
  const { fetchData, defaultPageSize = 20 } = options

  const state = reactive<TableState>({
    list: [],
    total: 0,
    page: 1,
    pageSize: defaultPageSize,
    totalPages: 0,
    loading: false,
  })

  const searchParams = reactive<Record<string, any>>({})

  async function load() {
    state.loading = true
    try {
      const res = await fetchData({
        ...searchParams,
        page: state.page,
        pageSize: state.pageSize,
      })
      // 处理统一响应格式
      const data = res.data || res
      state.list = data.list || []
      state.total = data.total || 0
      state.page = data.page || state.page
      state.totalPages = data.totalPages || 0
    } catch (e) {
      console.error('加载数据失败:', e)
    } finally {
      state.loading = false
    }
  }

  function handlePageChange(page: number) {
    state.page = page
    load()
  }

  function handleSizeChange(size: number) {
    state.pageSize = size
    state.page = 1
    load()
  }

  function handleSearch(params?: Record<string, any>) {
    Object.keys(searchParams).forEach((key) => delete searchParams[key])
    if (params) {
      Object.assign(searchParams, params)
    }
    state.page = 1
    load()
  }

  function resetSearch() {
    Object.keys(searchParams).forEach((key) => delete searchParams[key])
    state.page = 1
    load()
  }

  return {
    state,
    searchParams,
    load,
    handlePageChange,
    handleSizeChange,
    handleSearch,
    resetSearch,
  }
}
