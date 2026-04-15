import { ref, onMounted, onUnmounted } from 'vue'

export interface TableKeyboardOptions {
  onInsert?: () => void
  onDelete?: () => void
  onEdit?: () => void
  enabled?: boolean
}

/**
 * 表格键盘快捷键 composable
 * 支持 Insert 新增行、Delete 删除行、F2 编辑单元格
 */
export function useTableKeyboard(options: TableKeyboardOptions) {
  const { onInsert, onDelete, onEdit, enabled = true } = options

  const isEditing = ref(false)
  const currentRowIndex = ref(-1)

  function handleKeydown(event: KeyboardEvent) {
    if (!enabled) return

    // 如果正在编辑输入框，不处理快捷键
    const target = event.target as HTMLElement
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
      // 只处理 Escape 和 F2
      if (event.key === 'Escape') {
        isEditing.value = false
        target.blur()
        event.preventDefault()
      }
      return
    }

    switch (event.key) {
      case 'Insert':
        event.preventDefault()
        onInsert?.()
        break
      case 'Delete':
        event.preventDefault()
        onDelete?.()
        break
      case 'F2':
        event.preventDefault()
        isEditing.value = true
        onEdit?.()
        break
    }
  }

  function setRowIndex(index: number) {
    currentRowIndex.value = index
  }

  function startEdit() {
    isEditing.value = true
  }

  function endEdit() {
    isEditing.value = false
  }

  onMounted(() => {
    if (enabled) {
      document.addEventListener('keydown', handleKeydown)
    }
  })

  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown)
  })

  return {
    isEditing,
    currentRowIndex,
    setRowIndex,
    startEdit,
    endEdit,
  }
}

/**
 * 快捷键提示配置
 */
export const tableKeyboardShortcuts = [
  { key: 'Insert', description: '新增行' },
  { key: 'Delete', description: '删除当前行' },
  { key: 'F2', description: '编辑单元格' },
  { key: 'Esc', description: '退出编辑' },
]

/**
 * 生成快捷键提示文本
 */
export function getShortcutTips(): string {
  return tableKeyboardShortcuts.map(s => `${s.key}: ${s.description}`).join(' | ')
}
