import type { Router } from 'vue-router'

import { storeToRefs } from 'pinia'

import pinia from '@/plugins/pinia/setup'
import { useAuthStore } from '@/stores/auth'

export function setupAuthGuard(router: Router) {
  router.beforeEach(async (to, from) => {
    const authStore = useAuthStore(pinia)
    const { isLogin } = storeToRefs(authStore)

    const authPaths = ['/auth/sign-in', '/auth/login', '/auth/sign-up']
    const isAuthPage = authPaths.includes(to.path)
    const isFromAuthPage = authPaths.includes(from.path)

    // 如果已登录，从认证页面重定向
    if (isLogin.value && isAuthPage) {
      if (from.path && from.path !== to.path && !isFromAuthPage) {
        return from
      }
      return { path: '/dashboard' }
    }

    // 如果页面需要认证但未登录，重定向到登录页
    if (to.meta.auth && !isLogin.value && !isAuthPage) {
      return {
        path: '/auth/login',
        query: { redirect: to.fullPath },
      }
    }
  })
}
