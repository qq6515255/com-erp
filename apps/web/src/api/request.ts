import axios from 'axios'
import type { ApiResponse } from '@dream-crm/shared'
import router from '@/router'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
})

// Token 刷新锁 — 防止并发刷新
let isRefreshing = false
let refreshSubscribers: Array<(token: string) => void> = []

function subscribeTokenRefresh(cb: (token: string) => void) {
  refreshSubscribers.push(cb)
}

function onTokenRefreshed(newToken: string) {
  refreshSubscribers.forEach((cb) => cb(newToken))
  refreshSubscribers = []
}

// 请求拦截器
request.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器 — 直接解包到业务数据层
request.interceptors.response.use(
  (response) => {
    const res = response.data as ApiResponse
    // 成功响应：直接返回 data 字段（业务数据）
    if (res.code === 0) {
      return res.data
    }
    // 业务错误（code !== 0）：统一处理
    const errorMsg = res.message || '请求失败'
    console.error(`[API Error] code: ${res.code}, message: ${errorMsg}`)
    return Promise.reject(new Error(errorMsg))
  },
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401) {
      const refreshToken = localStorage.getItem('refreshToken')

      if (refreshToken && !originalRequest._retry) {
        originalRequest._retry = true

        if (isRefreshing) {
          // 已有刷新请求进行中，排队等待
          return new Promise((resolve) => {
            subscribeTokenRefresh((newToken: string) => {
              originalRequest.headers.Authorization = `Bearer ${newToken}`
              resolve(request(originalRequest))
            })
          })
        }

        isRefreshing = true
        try {
          // 使用原生 axios 避免拦截器循环
          const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'
          const res = await axios.post<ApiResponse<{ accessToken: string; refreshToken: string }>>(
            `${baseURL}/auth/refresh`,
            { refreshToken }
          )
          // 后端通过 TransformInterceptor 包装: { code: 0, data: { accessToken, refreshToken } }
          const tokenData = res.data?.data || res.data
          const newAccessToken = tokenData.accessToken
          const newRefreshToken = tokenData.refreshToken

          localStorage.setItem('accessToken', newAccessToken)
          localStorage.setItem('refreshToken', newRefreshToken)
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

          // 通知排队中的请求
          onTokenRefreshed(newAccessToken)
          isRefreshing = false

          return request(originalRequest)
        } catch {
          isRefreshing = false
          refreshSubscribers = []
          // 刷新失败，清除状态并跳转登录
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
          localStorage.removeItem('userInfo')
          router.push({ name: 'Login', query: { redirect: router.currentRoute.value.fullPath } })
          return Promise.reject(new Error('登录已过期，请重新登录'))
        }
      } else {
        // 无 refresh token 或已重试过，直接跳转登录
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('userInfo')
        router.push({ name: 'Login', query: { redirect: router.currentRoute.value.fullPath } })
        return Promise.reject(new Error('请先登录'))
      }
    }

    // 其他错误
    const message = error.response?.data?.message || error.message || '网络错误'
    return Promise.reject(new Error(message))
  }
)

export default request
