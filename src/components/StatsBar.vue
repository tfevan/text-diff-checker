<script setup lang="ts">
import type { DiffStats } from '@/core/diff'

defineProps<{ stats: DiffStats; position: number; total: number }>()
defineEmits<{ next: []; previous: [] }>()
</script>

<template>
  <div class="card flex flex-wrap items-center justify-between gap-3 p-3 text-sm">
    <dl class="flex flex-wrap items-center gap-4">
      <div class="flex gap-1.5 text-emerald-600 dark:text-emerald-400">
        <dt>Added</dt>
        <dd class="font-semibold">{{ stats.added }}</dd>
      </div>
      <div class="flex gap-1.5 text-rose-600 dark:text-rose-400">
        <dt>Removed</dt>
        <dd class="font-semibold">{{ stats.removed }}</dd>
      </div>
      <div class="flex gap-1.5 text-amber-600 dark:text-amber-400">
        <dt>Modified</dt>
        <dd class="font-semibold">{{ stats.modified }}</dd>
      </div>
      <div class="flex items-center gap-2">
        <dt>Similarity</dt>
        <dd class="flex items-center gap-2 font-semibold">
          <span class="h-1.5 w-24 overflow-hidden rounded-full bg-slate-500/20" aria-hidden="true">
            <span
              class="block h-full bg-indigo-500"
              :style="{ width: `${stats.similarity}%` }"
            ></span>
          </span>
          {{ stats.similarity }}%
        </dd>
      </div>
    </dl>
    <div class="flex items-center gap-2">
      <span class="text-slate-500" aria-live="polite">
        {{ position + 1 }} / {{ total }} changes
      </span>
      <button
        type="button"
        class="btn"
        :disabled="!total"
        title="Alt + ↑"
        @click="$emit('previous')"
      >
        ↑ Prev
      </button>
      <button type="button" class="btn" :disabled="!total" title="Alt + ↓" @click="$emit('next')">
        ↓ Next
      </button>
    </div>
  </div>
</template>
