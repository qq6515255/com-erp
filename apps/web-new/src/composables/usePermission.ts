import { useAuthStore } from '@/stores/auth'

export function usePermission() {
  const authStore = useAuthStore()

  /**
   * 检查是否拥有指定权限
   */
  function hasPermission(permission: string): boolean {
    return authStore.hasPermission(permission)
  }

  /**
   * 检查是否拥有任一权限
   */
  function hasAnyPermission(permissions: string[]): boolean {
    return authStore.hasAnyPermission(permissions)
  }

  /**
   * 检查是否拥有全部权限
   */
  function hasAllPermissions(permissions: string[]): boolean {
    return authStore.hasAllPermissions(permissions)
  }

  /**
   * 权限指令 - 用于模板中的条件渲染
   * @example v-permission="'product:create'"
   * @example v-permission="['product:create', 'product:edit']"
   */
  function checkPermission(value: string | string[]): boolean {
    if (Array.isArray(value)) {
      return hasAnyPermission(value)
    }
    return hasPermission(value)
  }

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    checkPermission,
  }
}
