import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: './', // 添加base路径，确保静态资源正确加载
  server: {
    port: 3000,
    host: true
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false, // 禁用sourcemap以减小构建大小
    rollupOptions: {
      output: {
        manualChunks: undefined // 禁用代码分割，确保单文件构建
      }
    }
  },
  // 添加公共资源处理
  publicDir: 'public',
  resolve: {
    alias: {
      '@': '/src'
    }
  }
})