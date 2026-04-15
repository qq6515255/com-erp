/**
 * Dream-CRM API 请求层
 * 基于 ofetch 实现，支持 JWT Token 自动刷新
 */
import { ofetch } from 'ofetch'
import { useCookies } from '@vueuse/integrations/useCookies'
import { toast } from 'vue-sonner'

import { API_BASE_URL, API_TIMEOUT } from '@/constants/app-config'

// Token 存储 key
const ACCESS_TOKEN_KEY = 'accessToken'
const REFRESH_TOKEN_KEY = 'refreshToken'

// 通用 Token 获取函数
function getToken(key: string): string | null {
  const cookies = useCookies([key])
  return cookies.get(key) || localStorage.getItem(key)
}

// 获取 Token
function getAccessToken(): string | null {
  return getToken(ACCESS_TOKEN_KEY)
}

function getRefreshToken(): string | null {
  return getToken(REFRESH_TOKEN_KEY)
}

// 设置 Token
export function setTokens(accessToken: string, refreshToken?: string) {
  const cookies = useCookies([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY])
  cookies.set(ACCESS_TOKEN_KEY, accessToken, { path: '/' })
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  if (refreshToken) {
    cookies.set(REFRESH_TOKEN_KEY, refreshToken, { path: '/' })
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
  }
}

// 清除 Token
export function clearTokens() {
  const cookies = useCookies([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY])
  cookies.remove(ACCESS_TOKEN_KEY)
  cookies.remove(REFRESH_TOKEN_KEY)
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

// 刷新 Token 状态
let isRefreshing = false
let refreshPromise: Promise<boolean> | null = null

// 刷新 Token
async function refreshAccessToken(): Promise<boolean> {
  if (isRefreshing && refreshPromise) {
    return refreshPromise
  }

  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    return false
  }

  isRefreshing = true
  refreshPromise = ofetch<{ code: number; data: { accessToken: string; refreshToken?: string } }>('/auth/refresh', {
    baseURL: API_BASE_URL,
    method: 'POST',
    body: { refreshToken },
  })
    .then((res) => {
      if (res.code === 0 && res.data?.accessToken) {
        setTokens(res.data.accessToken, res.data.refreshToken)
        return true
      }
      clearTokens()
      return false
    })
    .catch(() => {
      clearTokens()
      return false
    })
    .finally(() => {
      isRefreshing = false
      refreshPromise = null
    })

  return refreshPromise
}

// 创建 API fetch 实例
const apiFetch = ofetch.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT ?? 30000,

  // 请求拦截
  onRequest({ options }) {
    const token = getAccessToken()
    if (token) {
      // 使用 setHeader 方法设置 Authorization
      const headers = new Headers(options.headers as HeadersInit)
      headers.set('Authorization', `Bearer ${token}`)
      options.headers = headers
    }
  },

  // 请求错误
  onRequestError({ error }) {
    console.error('Request error:', error)
  },

  // 响应拦截
  onResponse() {
    // 可以在这里处理通用响应逻辑
  },

  // 响应错误处理
  async onResponseError({ response, options }) {
    const status = response.status

    // 从响应中提取错误信息
    const extractErrorMessage = (): string => {
      const data = response._data
      // 后端标准格式: { code, message, data }
      if (data?.message) {
        return data.message
      }
      // NestJS 标准错误格式
      if (data?.error?.message) {
        // 如果是校验错误数组，拼接所有错误
        if (Array.isArray(data.message)) {
          return data.message.join('; ')
        }
        return data.error.message
      }
      // 默认状态码对应的错误信息
      const statusMessages: Record<number, string> = {
        400: '请求参数错误',
        401: '未授权，请重新登录',
        403: '没有权限执行此操作',
        404: '请求的资源不存在',
        500: '服务器内部错误',
        502: '网关错误',
        503: '服务暂时不可用',
        504: '网关超时',
      }
      return statusMessages[status] || `请求失败 (${status})`
    }

    // Token 过期，尝试刷新
    if (status === 401) {
      const refreshed = await refreshAccessToken()
      if (refreshed && options) {
        // 重试原请求
        const token = getAccessToken()
        if (token) {
          const headers = new Headers(options.headers as HeadersInit)
          headers.set('Authorization', `Bearer ${token}`)
          options.headers = headers
        }
      } else {
        // 刷新失败，跳转登录页
        clearTokens()
        window.location.href = '/auth/sign-in'
      }
      return
    }

    // 其他错误状态码，展示错误提示
    const errorMessage = extractErrorMessage()
    toast.error(errorMessage)

    // 400 错误时，额外打印详细信息便于调试
    if (status === 400 && response._data) {
      console.warn('Validation error:', response._data)
    }
  },
})

export function useApiFetch() {
  return {
    apiFetch,
    getAccessToken,
    getRefreshToken,
    setTokens,
    clearTokens,
  }
}
