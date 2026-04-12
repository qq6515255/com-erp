import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue(), vueJsx(), tailwindcss()],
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
  },
})
