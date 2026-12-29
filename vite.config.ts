import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['src/**/*.spec.ts'],
    coverage: {
      include: ['src/{core,components,composables}/**/*.{ts,vue}'],
      thresholds: { lines: 90, functions: 90, branches: 85, statements: 90 },
    },
  },
})
