import { ref, reactive } from 'vue'

export interface TableState<T = any> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  loading: boolean
}

export interface UseTableOptions<T = any> {
  fetchData: (params: any) => Promise<{ code: number; data: { list: T[]; total: number; page: number; pageSize: number; totalPages: number } }>
  defaultPageSize?: number
}

export function useTable<T = any>(options: UseTableOptions<T>) {
  const { fetchData, defaultPageSize = 20 } = options

  const list = ref<T[]>([])
  const total = ref(0)
  const page = ref(1)
  const pageSize = ref(defaultPageSize)
  const totalPages = ref(0)
  const loading = ref(false)

  const searchParams = ref<Record<string, any>>({})

  // 加载数据
  async function load(params?: Record<string, any>) {
    if (params) {
      searchParams.value = { ...searchParams.value, ...params }
    }

    loading.value = true
    try {
      const res = await fetchData({
        page: page.value,
        pageSize: pageSize.value,
        ...searchParams.value,
      })

      if (res.code === 0) {
        list.value = res.data.list || []
        total.value = res.data.total || 0
        page.value = res.data.page || 1
        pageSize.value = res.data.pageSize || pageSize.value
        totalPages.value = res.data.totalPages || Math.ceil(total.value / pageSize.value)
      }
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      loading.value = false
    }
  }

  // 搜索
  function handleSearch(params: Record<string, any>) {
    page.value = 1
    searchParams.value = params
    load()
  }

  // 重置搜索
  function resetSearch() {
    page.value = 1
    searchParams.value = {}
    load()
  }

  // 分页变化
  function handlePageChange(newPage: number) {
    page.value = newPage
    load()
  }

  // 每页条数变化
  function handlePageSizeChange(newPageSize: number) {
    page.value = 1
    pageSize.value = newPageSize
    load()
  }

  // 刷新当前页
  function refresh() {
    load()
  }

  const state = reactive({
    get list() { return list.value },
    get total() { return total.value },
    get page() { return page.value },
    get pageSize() { return pageSize.value },
    get totalPages() { return totalPages.value },
    get loading() { return loading.value },
  })

  return {
    state,
    searchParams,
    load,
    handleSearch,
    resetSearch,
    handlePageChange,
    handlePageSizeChange,
    refresh,
  }
}
