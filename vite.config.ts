import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { createStructuredData } from './src/seo.ts'

const structuredData = (): Plugin => ({
  name: 'structured-data',
  transformIndexHtml: () => [
    {
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      children: createStructuredData(),
      injectTo: 'head',
    },
  ],
})

export default defineConfig({
  plugins: [vue(), tailwindcss(), structuredData()],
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
