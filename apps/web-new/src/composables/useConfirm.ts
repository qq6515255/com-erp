import { ref } from 'vue'

interface ConfirmOptions {
  title?: string
  description?: string
  confirmText?: string
  cancelText?: string
  destructive?: boolean
}

export function useConfirm() {
  const isOpen = ref(false)
  const options = ref<ConfirmOptions>({})
  const resolvePromise = ref<((value: boolean) => void) | null>(null)

  /**
   * 显示确认对话框
   * @returns Promise<boolean> - 用户点击确认返回 true，取消返回 false
   */
  async function confirm(opts: ConfirmOptions = {}): Promise<boolean> {
    options.value = {
      title: opts.title || '确认',
      description: opts.description || '确定要执行此操作吗？',
      confirmText: opts.confirmText || '确认',
      cancelText: opts.cancelText || '取消',
      destructive: opts.destructive ?? false,
    }
    isOpen.value = true

    return new Promise((resolve) => {
      resolvePromise.value = resolve
    })
  }

  /**
   * 显示删除确认对话框
   */
  async function confirmDelete(itemName?: string): Promise<boolean> {
    return confirm({
      title: '确认删除',
      description: itemName
        ? `确定要删除「${itemName}」吗？此操作不可撤销。`
        : '确定要删除吗？此操作不可撤销。',
      confirmText: '删除',
      destructive: true,
    })
  }

  /**
   * 用户点击确认
   */
  function handleConfirm() {
    isOpen.value = false
    resolvePromise.value?.(true)
    resolvePromise.value = null
  }

  /**
   * 用户点击取消
   */
  function handleCancel() {
    isOpen.value = false
    resolvePromise.value?.(false)
    resolvePromise.value = null
  }

  return {
    isOpen,
    options,
    confirm,
    confirmDelete,
    handleConfirm,
    handleCancel,
  }
}
