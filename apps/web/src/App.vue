<template>
  <TooltipProvider>
    <router-view />
    <Toaster />
  </TooltipProvider>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { hotkeyManager } from '@/composables/useHotkey'

// 初始化全局快捷键监听
onMounted(() => {
  // hotkeyManager 会在首次注册时自动初始化监听
  // 这里仅确保在应用启动时准备好
})

// 应用卸载时清理
onUnmounted(() => {
  hotkeyManager.destroy()
})
</script>
