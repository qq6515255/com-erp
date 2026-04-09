import { ref } from 'vue'

interface ConfirmOptions {
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
  type?: 'danger' | 'warning' | 'info'
}

export function useConfirm() {
  const visible = ref(false)
  const options = ref<ConfirmOptions>({ message: '' })
  const resolveRef = ref<((value: boolean) => void) | null>(null)

  function confirm(opts: ConfirmOptions): Promise<boolean> {
    options.value = {
      title: '确认操作',
      confirmText: '确定',
      cancelText: '取消',
      type: 'warning',
      ...opts,
    }
    visible.value = true
    return new Promise((resolve) => {
      resolveRef.value = resolve
    })
  }

  function handleConfirm() {
    visible.value = false
    resolveRef.value?.(true)
    resolveRef.value = null
  }

  function handleCancel() {
    visible.value = false
    resolveRef.value?.(false)
    resolveRef.value = null
  }

  return {
    visible,
    options,
    confirm,
    handleConfirm,
    handleCancel,
  }
}
