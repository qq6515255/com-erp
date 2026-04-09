import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth'
import type { LoginVO } from '@dream-crm/shared'

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref(localStorage.getItem('accessToken') || '')
  const refreshToken = ref(localStorage.getItem('refreshToken') || '')
  const user = ref<LoginVO['user'] | null>(null)
  const permissions = ref<string[]>([])

  const isAuthenticated = computed(() => !!accessToken.value)

  async function login(username: string, password: string) {
    const res = await authApi.login({ username, password })
    const data = (res as any).data || res
    accessToken.value = data.accessToken
    refreshToken.value = data.refreshToken
    user.value = data.user
    permissions.value = data.user?.permissions || []
    localStorage.setItem('accessToken', data.accessToken)
    localStorage.setItem('refreshToken', data.refreshToken)
    saveUserInfo()
  }

  async function fetchUserInfo() {
    if (accessToken.value && !user.value) {
      try {
        // 先尝试从 /auth/me 接口获取
        const res = await authApi.me()
        const data = (res as any).data || res
        user.value = data
        permissions.value = data?.permissions || []
        saveUserInfo()
      } catch {
        // 接口失败则从 localStorage 兜底
        try {
          const saved = localStorage.getItem('userInfo')
          if (saved) {
            const info = JSON.parse(saved)
            user.value = info
            permissions.value = info?.permissions || []
          }
        } catch {
          // 都失败则清空
          logout()
        }
      }
    }
  }

  function logout() {
    accessToken.value = ''
    refreshToken.value = ''
    user.value = null
    permissions.value = []
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('userInfo')
  }

  function hasPermission(code: string): boolean {
    return permissions.value.includes(code)
  }

  function saveUserInfo() {
    if (user.value) {
      localStorage.setItem('userInfo', JSON.stringify(user.value))
    }
  }

  return {
    accessToken,
    refreshToken,
    user,
    permissions,
    isAuthenticated,
    login,
    logout,
    hasPermission,
    fetchUserInfo,
    saveUserInfo,
  }
})
