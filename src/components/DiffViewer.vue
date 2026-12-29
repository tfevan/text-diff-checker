<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { useVirtualList } from '@/composables/useVirtualList'
import type { Comparison } from '@/core/comparison'
import { collapseRows } from '@/core/view/rows'
import type { ViewItem } from '@/core/view/rows'
import { toUnified } from '@/core/view/unified'
import type { UnifiedItem } from '@/core/view/unified'
import type { ViewMode } from './DiffToolbar.vue'
import SplitRow from './SplitRow.vue'
import UnifiedRow from './UnifiedRow.vue'

const props = defineProps<{
  comparison: Comparison
  view: ViewMode
  collapse: boolean
  activeRow: number | null
}>()

type Entry = { key: string } & (
  | { kind: 'gap'; start: number; count: number }
  | { kind: 'split'; item: Extract<ViewItem, { kind: 'row' }> }
  | { kind: 'unified'; item: Extract<UnifiedItem, { kind: 'line' }> }
)

const container = useTemplateRef('container')
const expanded = ref(new Set<number>())
const rows = computed(() => props.comparison.result.rows)
const hasChanges = computed(() => {
  const { added, removed, modified } = props.comparison.result.stats
  return added + removed + modified > 0
})

const items = computed<ViewItem[]>(() =>
  props.collapse && hasChanges.value
    ? collapseRows(rows.value, expanded.value)
    : rows.value.map((row, index) => ({ kind: 'row', index, row })),
)

const entries = computed<Entry[]>(() => {
  if (props.view === 'unified') {
    return toUnified(items.value).map((item) =>
      item.kind === 'gap' ? item : { kind: 'unified', key: `u-${item.key}`, item },
    )
  }

  return items.value.map((item) =>
    item.kind === 'gap'
      ? { ...item, key: `gap-${String(item.start)}` }
      : { kind: 'split', key: `s-${String(item.index)}`, item },
  )
})

const { range, paddingTop, paddingBottom, onScroll, scrollToIndex } = useVirtualList(
  container,
  () => entries.value.map((entry) => entry.key),
)
const visible = computed(() => entries.value.slice(range.value.start, range.value.end))

watch(rows, () => {
  expanded.value = new Set()
})

watch(
  () => props.activeRow,
  async (row) => {
    if (row === null) return
    await nextTick()

    const index = entries.value.findIndex(
      (entry) => entry.kind !== 'gap' && entry.item.index === row,
    )
    if (index !== -1) await scrollToIndex(index)
  },
)
</script>

<template>
  <section class="card overflow-hidden" aria-label="Comparison result">
    <p v-if="!hasChanges" role="status" class="border-b border-line p-3 text-center text-sm">
      ✅ No differences found with the current options.
    </p>
    <div
      ref="container"
      tabindex="0"
      class="max-h-[70vh] overflow-auto font-mono text-[13px] leading-6"
      @scroll.passive="onScroll"
    >
      <div :style="{ paddingTop: `${paddingTop}px`, paddingBottom: `${paddingBottom}px` }">
        <div
          v-for="entry in visible"
          :key="entry.key"
          :data-key="entry.key"
          :class="{
            'outline-2 -outline-offset-2 outline-indigo-500':
              entry.kind !== 'gap' && entry.item.index === activeRow,
          }"
        >
          <button
            v-if="entry.kind === 'gap'"
            type="button"
            class="gap"
            @click="expanded.add(entry.start)"
          >
            ⋯ Show {{ entry.count }} unchanged lines
          </button>
          <SplitRow v-else-if="entry.kind === 'split'" :row="entry.item.row" :comparison />
          <UnifiedRow v-else :item="entry.item" :comparison />
        </div>
      </div>
    </div>
  </section>
</template>
