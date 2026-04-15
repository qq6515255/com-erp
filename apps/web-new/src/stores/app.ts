import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export type Theme = 'light' | 'dark' | 'system'
export type ContentLayout = 'centered' | 'full'

export const useAppStore = defineStore('app', () => {
  // 侧边栏折叠状态
  const sidebarCollapsed = ref(false)

  // 主题
  const theme = ref<Theme>((localStorage.getItem('theme') as Theme) || 'system')

  // 内容布局
  const contentLayout = ref<ContentLayout>(
    (localStorage.getItem('contentLayout') as ContentLayout) || 'centered'
  )

  // 监听主题变化，同步到 localStorage 和 DOM
  watch(theme, (newTheme) => {
    localStorage.setItem('theme', newTheme)
    applyTheme(newTheme)
  }, { immediate: true })

  // 监听布局变化
  watch(contentLayout, (newLayout) => {
    localStorage.setItem('contentLayout', newLayout)
  })

  /**
   * 应用主题到 DOM
   */
  function applyTheme(theme: Theme) {
    const root = document.documentElement
    root.classList.remove('light', 'dark')

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      root.classList.add(systemTheme)
    } else {
      root.classList.add(theme)
    }
  }

  /**
   * 切换侧边栏折叠状态
   */
  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  /**
   * 设置侧边栏折叠状态
   */
  function setSidebarCollapsed(collapsed: boolean) {
    sidebarCollapsed.value = collapsed
  }

  /**
   * 设置主题
   */
  function setTheme(newTheme: Theme) {
    theme.value = newTheme
  }

  /**
   * 设置内容布局
   */
  function setContentLayout(layout: ContentLayout) {
    contentLayout.value = layout
  }

  /**
   * 获取当前实际主题
   */
  function getActualTheme(): 'light' | 'dark' {
    if (theme.value === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return theme.value
  }

  return {
    // 状态
    sidebarCollapsed,
    theme,
    contentLayout,

    // 方法
    toggleSidebar,
    setSidebarCollapsed,
    setTheme,
    setContentLayout,
    getActualTheme,
  }
})
