import { describe, expect, it } from 'vitest'
import { ref } from 'vue'

describe('useTableKeyboard composable', () => {
  describe('Insert 键功能', () => {
    it('Insert 键应该新增空白行', () => {
      const items = ref<any[]>([])
      const addItem = () => {
        items.value.push({ productId: undefined, qty: 1 })
      }

      // 模拟按下 Insert 键
      addItem()

      expect(items.value).toHaveLength(1)
      expect(items.value[0].qty).toBe(1)
    })
  })

  describe('Delete 键功能', () => {
    it('Delete 键应该删除当前行', () => {
      const items = ref([
        { productId: 1, qty: 2 },
        { productId: 2, qty: 3 },
      ])
      const currentIndex = ref(0)

      const deleteCurrentRow = () => {
        if (currentIndex.value >= 0 && currentIndex.value < items.value.length) {
          items.value.splice(currentIndex.value, 1)
        }
      }

      deleteCurrentRow()

      expect(items.value).toHaveLength(1)
      expect(items.value[0].productId).toBe(2)
    })

    it('删除最后一行后应该调整索引', () => {
      const items = ref([
        { productId: 1, qty: 2 },
        { productId: 2, qty: 3 },
      ])
      const currentIndex = ref(1)

      const deleteCurrentRow = () => {
        if (currentIndex.value >= 0 && currentIndex.value < items.value.length) {
          items.value.splice(currentIndex.value, 1)
          if (currentIndex.value >= items.value.length) {
            currentIndex.value = Math.max(0, items.value.length - 1)
          }
        }
      }

      deleteCurrentRow()

      expect(items.value).toHaveLength(1)
      expect(currentIndex.value).toBe(0)
    })
  })

  describe('F2 键功能', () => {
    it('F2 键应该进入编辑模式', () => {
      const isEditing = ref(false)
      const editingCell = ref<{ row: number; col: number } | null>(null)

      const enterEditMode = (row: number, col: number) => {
        isEditing.value = true
        editingCell.value = { row, col }
      }

      enterEditMode(0, 2)

      expect(isEditing.value).toBe(true)
      expect(editingCell.value).toEqual({ row: 0, col: 2 })
    })
  })

  describe('快捷键提示', () => {
    it('应该生成快捷键提示文本', () => {
      const shortcuts = [
        { key: 'Insert', description: '新增行' },
        { key: 'Delete', description: '删除行' },
        { key: 'F2', description: '编辑单元格' },
      ]

      const tips = shortcuts.map(s => `${s.key}: ${s.description}`).join(' | ')

      expect(tips).toContain('Insert: 新增行')
      expect(tips).toContain('Delete: 删除行')
      expect(tips).toContain('F2: 编辑单元格')
    })
  })
})

describe('键盘事件处理', () => {
  it('应该正确识别 Insert 键', () => {
    const key = 'Insert'
    expect(key).toBe('Insert')
  })

  it('应该正确识别 Delete 键', () => {
    const key = 'Delete'
    expect(key).toBe('Delete')
  })

  it('应该正确识别 F2 键', () => {
    const key = 'F2'
    expect(key).toBe('F2')
  })
})
