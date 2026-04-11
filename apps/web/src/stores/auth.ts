import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth'

interface UserInfo {
  id: number
  username: string
  realName: string
  avatar: string | null
  permissions: string[]
}

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref(localStorage.getItem('accessToken') || '')
  const refreshToken = ref(localStorage.getItem('refreshToken') || '')
  const user = ref<UserInfo | null>(null)
  const permissions = ref<string[]>([])

  const isAuthenticated = computed(() => !!accessToken.value)

  async function login(username: string, password: string) {
    // 响应拦截器已解包到业务数据层，res 就是 { accessToken, refreshToken, expiresIn, user }
    const data = (await authApi.login({ username, password })) as any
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
        // 响应拦截器已解包，res 就是用户信息对象
        const data = (await authApi.me()) as any
        user.value = data
        permissions.value = data?.permissions || []
        saveUserInfo()
      } catch {
        // 接口失败则从 localStorage 兜底
        try {
          const saved = localStorage.getItem('userInfo')
          if (saved) {
            const info = JSON.parse(saved) as UserInfo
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
