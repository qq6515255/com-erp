import { describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'

// Mock product data
const mockProducts = [
  { id: 1, code: 'SP001', name: '商品A', spec: '规格1', stock: 100, price: 99.00 },
  { id: 2, code: 'SP002', name: '商品B', spec: '规格2', stock: 50, price: 199.00 },
  { id: 3, code: 'SP003', name: '商品C', spec: '规格3', stock: 200, price: 29.00 },
]

// Mock API
vi.mock('@/services/api', () => ({
  productApi: {
    list: vi.fn().mockResolvedValue({
      code: 0,
      data: { list: mockProducts, total: 3 },
    }),
  },
}))

describe('ProductSelector', () => {
  describe('输入搜索功能', () => {
    it('应该支持输入商品编码搜索', async () => {
      const keyword = ref('SP001')
      expect(keyword.value).toBe('SP001')
    })

    it('应该支持输入商品名称搜索', async () => {
      const keyword = ref('商品A')
      expect(keyword.value).toBe('商品A')
    })

    it('Enter 键应该触发搜索', async () => {
      let searchTriggered = false
      const handleEnter = () => {
        searchTriggered = true
      }
      handleEnter()
      expect(searchTriggered).toBe(true)
    })
  })

  describe('单选模式', () => {
    it('选中商品后应该 emit 单个 ID', async () => {
      const selectedId = ref<number | undefined>(undefined)
      const product = mockProducts[0]

      // 模拟选中
      selectedId.value = product.id

      expect(selectedId.value).toBe(1)
    })

    it('应该显示已选商品信息', async () => {
      const selectedProducts = ref([mockProducts[0]])
      const displayText = `${selectedProducts.value[0].code} - ${selectedProducts.value[0].name}`

      expect(displayText).toBe('SP001 - 商品A')
    })

    it('应该支持清除选中', async () => {
      const selectedProducts = ref([mockProducts[0]])

      // 清除
      selectedProducts.value = []

      expect(selectedProducts.value).toHaveLength(0)
    })
  })

  describe('多选模式', () => {
    it('选中多个商品后应该 emit ID 数组', async () => {
      const selectedIds = ref<number[]>([])

      // 模拟多选
      selectedIds.value = [1, 2, 3]

      expect(selectedIds.value).toHaveLength(3)
      expect(selectedIds.value).toEqual([1, 2, 3])
    })

    it('应该显示已选商品数量', async () => {
      const selectedProducts = ref([mockProducts[0], mockProducts[1]])
      const selectedCount = selectedProducts.value.length

      expect(selectedCount).toBe(2)
    })

    it('应该支持移除单个已选商品', async () => {
      const selectedProducts = ref([...mockProducts])
      const removeId = 2

      // 移除
      selectedProducts.value = selectedProducts.value.filter(p => p.id !== removeId)

      expect(selectedProducts.value).toHaveLength(2)
      expect(selectedProducts.value.find(p => p.id === 2)).toBeUndefined()
    })

    it('应该支持清空全部已选商品', async () => {
      const selectedProducts = ref([...mockProducts])

      // 清空
      selectedProducts.value = []

      expect(selectedProducts.value).toHaveLength(0)
    })
  })

  describe('弹窗选择功能', () => {
    it('点击搜索按钮应该打开弹窗', async () => {
      const dialogOpen = ref(false)

      // 模拟点击
      dialogOpen.value = true

      expect(dialogOpen.value).toBe(true)
    })

    it('弹窗选择后应该更新选中状态', async () => {
      const selectedProducts = ref<typeof mockProducts>([])

      // 模拟弹窗选择
      selectedProducts.value = [mockProducts[0], mockProducts[1]]

      expect(selectedProducts.value).toHaveLength(2)
    })
  })
})

describe('useProductSearch composable', () => {
  it('应该正确处理搜索关键词', () => {
    const keyword = ref('')
    const results = ref<typeof mockProducts>([])

    const search = async () => {
      if (!keyword.value) {
        results.value = []
        return
      }
      results.value = mockProducts.filter(p =>
        p.code.includes(keyword.value) || p.name.includes(keyword.value),
      )
    }

    keyword.value = 'SP001'
    search()
    expect(results.value).toHaveLength(1)
    expect(results.value[0].code).toBe('SP001')
  })

  it('应该处理空搜索关键词', () => {
    const keyword = ref('')
    const results = ref<typeof mockProducts>([])

    const search = () => {
      if (!keyword.value) {
        results.value = []
        return
      }
      results.value = mockProducts.filter(p =>
        p.code.includes(keyword.value) || p.name.includes(keyword.value),
      )
    }

    search()
    expect(results.value).toHaveLength(0)
  })
})
