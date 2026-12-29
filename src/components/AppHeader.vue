<script setup lang="ts">
defineProps<{ isDark: boolean }>()
defineEmits<{ toggleTheme: [] }>()
</script>

<template>
  <header class="flex items-center justify-between gap-4 py-6">
    <div class="flex items-center gap-3">
      <img :src="'/favicon.svg'" alt="" class="size-11 rounded-xl shadow-lg shadow-indigo-500/30" />
      <div>
        <h1 class="text-xl font-semibold tracking-tight sm:text-2xl">
          Text &amp; Code Diff Checker
        </h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">
          Private by design. Nothing leaves your browser.
        </p>
      </div>
    </div>
    <button type="button" class="btn" :aria-pressed="isDark" @click="$emit('toggleTheme')">
      {{ isDark ? '☀️ Light' : '🌙 Dark' }}
    </button>
  </header>
</template>
