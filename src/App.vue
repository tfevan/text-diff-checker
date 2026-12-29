<script setup lang="ts">
import { ref } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import DiffToolbar from '@/components/DiffToolbar.vue'
import type { ViewMode } from '@/components/DiffToolbar.vue'
import DiffViewer from '@/components/DiffViewer.vue'
import ExportBar from '@/components/ExportBar.vue'
import StatsBar from '@/components/StatsBar.vue'
import TextEditor from '@/components/TextEditor.vue'
import { useChangeNavigation } from '@/composables/useChangeNavigation'
import { useDiff } from '@/composables/useDiff'
import { useExport } from '@/composables/useExport'
import { useShortcuts } from '@/composables/useShortcuts'
import { useTheme } from '@/composables/useTheme'
import { SAMPLE_MODIFIED, SAMPLE_ORIGINAL } from '@/sample'

const { original, modified, options, language, comparison, isBusy, error, isEmpty, swap, clear } =
  useDiff()
const { message, copyPatch, downloadPatch, downloadReport } = useExport(
  () => ({ original: original.value, modified: modified.value }),
  () => comparison.value.result,
)
const { isDark, toggle } = useTheme()
const { total, position, activeRow, next, previous } = useChangeNavigation(
  () => comparison.value.result.rows,
)

const view = ref<ViewMode>(window.matchMedia('(min-width: 768px)').matches ? 'split' : 'unified')
const collapse = ref(true)

function loadSample(): void {
  original.value = SAMPLE_ORIGINAL
  modified.value = SAMPLE_MODIFIED
}

useShortcuts({
  ArrowDown: next,
  ArrowUp: previous,
  KeyS: swap,
  KeyV: () => {
    view.value = view.value === 'split' ? 'unified' : 'split'
  },
})
</script>

<template>
  <a href="#main" class="btn sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2">
    Skip to content
  </a>
  <div class="mx-auto flex min-h-screen max-w-7xl flex-col gap-4 px-4 pb-10 sm:px-6">
    <AppHeader :is-dark="isDark" @toggle-theme="toggle" />

    <main id="main" class="flex flex-col gap-4" :aria-busy="isBusy">
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn" @click="loadSample">Load sample</button>
        <button type="button" class="btn" title="Alt + S" :disabled="isEmpty" @click="swap">
          ⇄ Swap
        </button>
        <button type="button" class="btn" :disabled="isEmpty" @click="clear">Clear all</button>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <TextEditor
          v-model="original"
          label="Original"
          placeholder="Paste or drop the original text"
        />
        <TextEditor
          v-model="modified"
          label="Modified"
          placeholder="Paste or drop the changed text"
        />
      </div>

      <DiffToolbar
        v-model:options="options"
        v-model:view="view"
        v-model:language="language"
        v-model:collapse="collapse"
        :detected="comparison.language"
      />

      <p v-if="error" role="alert" class="card p-4 text-rose-600">{{ error }}</p>

      <p v-if="isBusy" role="status" class="animate-pulse text-center text-sm text-indigo-500">
        Comparing…
      </p>

      <template v-if="!isEmpty && comparison.result.rows.length">
        <StatsBar
          :stats="comparison.result.stats"
          :position="position"
          :total="total"
          @next="next"
          @previous="previous"
        />
        <ExportBar
          :message="message"
          :disabled="isBusy"
          @copy="copyPatch"
          @patch="downloadPatch"
          @report="downloadReport"
        />
        <DiffViewer
          :comparison="comparison"
          :view="view"
          :collapse="collapse"
          :active-row="activeRow"
        />
      </template>
      <p v-else-if="isEmpty" class="card border-dashed p-10 text-center text-slate-500">
        Add text on both sides to see the differences, or load the sample.
      </p>
    </main>

    <footer class="mt-auto pt-6 text-center text-xs text-slate-500">
      Alt + ↑ / ↓ moves between changes · Alt + S swaps · Alt + V toggles the view
    </footer>
  </div>
</template>
