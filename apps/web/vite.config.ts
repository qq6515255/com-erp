import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import tailwindcss from '@tailwindcss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Component from 'unplugin-vue-components/vite'
import { resolve } from 'path'

// Vue Router 自动导入配置（兼容 vue-router < 4.5.0）
const VueRouterAutoImports = {
  'vue-router': ['useRouter', 'useRoute', 'onBeforeRouteLeave', 'onBeforeRouteUpdate', 'useLink'],
}

export default defineConfig({
  plugins: [
    vue(),
    vueJsx(),
    tailwindcss(),
    // 自动导入 Vue/Router API 和 composables
    AutoImport({
      include: [/\.[tj]sx?$/, /\.vue$/],
      imports: ['vue', VueRouterAutoImports],
      dirs: ['src/composables/**/*.ts', 'src/stores/**/*.ts'],
      defaultExportByFilename: true,
      dts: 'src/types/auto-import.d.ts',
    }),
    // 自动注册 components 目录下的组件
    Component({
      dirs: ['src/components'],
      collapseSamePrefixes: true,
      directoryAsNamespace: true,
      dts: 'src/types/auto-import-components.d.ts',
    }),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@dream-crm/shared': resolve(__dirname, '../../packages/shared/dist/index.js'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  optimizeDeps: {
    include: [
      '@dream-crm/shared',
      '@dream-crm/shared/constants',
      '@dream-crm/shared/types',
      '@dream-crm/shared/utils',
    ],
  },
  build: {
    commonjsOptions: {
      include: [/shared\/dist/, /node_modules/],
      transformMixedEsModules: true,
    },
    rollupOptions: {
      output: {
        manualChunks: {
          // Vue 核心
          'vue-vendor': ['vue', 'vue-router', 'pinia'],
          // UI 组件库
          'ui-vendor': [
            'reka-ui',
            'radix-vue',
            'class-variance-authority',
            'clsx',
            'tailwind-merge',
          ],
          // 表格
          'table-vendor': ['vxe-table', 'xe-utils', '@tanstack/vue-table'],
          // 工具库
          'utils-vendor': ['dayjs', '@vueuse/core', 'axios'],
          // Excel 导出（大体积，按需加载）
          'xlsx-vendor': ['xlsx'],
          // 图标
          'icons-vendor': ['lucide-vue-next'],
        },
      },
    },
    chunkSizeWarningLimit: 500,
  },
})
