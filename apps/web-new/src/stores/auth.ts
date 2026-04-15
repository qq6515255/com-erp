import { defineStore } from 'pinia'

import { authApi } from '@/services/api'
import { clearTokens, setTokens } from '@/composables/use-fetch'

export interface User {
  id: number
  username: string
  realName?: string
  email?: string
  phone?: string
  avatar?: string
  status: boolean
  roleId?: number
  role?: {
    id: number
    name: string
    code: string
  }
  permissions?: string[]
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isLogin = ref(false)
  const loading = ref(false)

  // 登录
  async function login(username: string, password: string) {
    loading.value = true
    try {
      const res = await authApi.login({ username, password })
      if (res.code === 0 && res.data) {
        setTokens(res.data.accessToken, res.data.refreshToken)
        user.value = res.data.user
        isLogin.value = true
        return { success: true }
      }
      return { success: false, message: res.message || '登录失败' }
    } catch (error: any) {
      return { success: false, message: error?.message || '登录失败' }
    } finally {
      loading.value = false
    }
  }

  // 获取当前用户信息
  async function fetchUser() {
    if (!isLogin.value) return null
    try {
      const res = await authApi.me()
      if (res.code === 0 && res.data) {
        user.value = res.data
        return res.data
      }
      return null
    } catch {
      logout()
      return null
    }
  }

  // 登出
  async function logout() {
    try {
      await authApi.logout()
    } catch {
      // ignore
    } finally {
      user.value = null
      isLogin.value = false
      clearTokens()
    }
  }

  // 检查权限
  function hasPermission(permission: string): boolean {
    if (!user.value?.permissions) return false
    return user.value.permissions.includes(permission)
  }

  // 检查多个权限（任一满足）
  function hasAnyPermission(permissions: string[]): boolean {
    return permissions.some(p => hasPermission(p))
  }

  // 检查多个权限（全部满足）
  function hasAllPermissions(permissions: string[]): boolean {
    return permissions.every(p => hasPermission(p))
  }

  return {
    user,
    isLogin,
    loading,
    login,
    logout,
    fetchUser,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  }
})
