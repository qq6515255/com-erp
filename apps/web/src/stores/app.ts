import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const sidebarCollapsed = ref(false)
  const theme = ref<'light' | 'dark' | 'system'>((localStorage.getItem('theme') as any) || 'system')

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function setTheme(t: 'light' | 'dark' | 'system') {
    theme.value = t
    localStorage.setItem('theme', t)
    applyTheme()
  }

  function applyTheme() {
    const root = document.documentElement
    if (
      theme.value === 'dark' ||
      (theme.value === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    ) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }

  // 初始化主题
  applyTheme()

  return { sidebarCollapsed, theme, toggleSidebar, setTheme }
})
