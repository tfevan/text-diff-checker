<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import type { Comparison } from '@/composables/useDiff'
import type { DiffRow } from '@/core/diff'
import { collapseRows } from '@/core/view/rows'
import type { ViewItem } from '@/core/view/rows'
import { toUnified } from '@/core/view/unified'
import type { Side } from '@/core/view/unified'
import CodeLine from './CodeLine.vue'
import type { ViewMode } from './DiffToolbar.vue'

const props = defineProps<{
  comparison: Comparison
  view: ViewMode
  collapse: boolean
  activeRow: number | null
}>()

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
const unified = computed(() => toUnified(items.value))

const BACKGROUNDS = {
  insert: 'bg-emerald-500/10',
  delete: 'bg-rose-500/10',
  ignored: 'opacity-50',
  equal: '',
}
const MARKS = { left: 'rounded-sm bg-rose-500/30', right: 'rounded-sm bg-emerald-500/30' }
const SIGNS = { insert: '+', delete: '−', ignored: '', equal: '' }
const SIDES: Side[] = ['left', 'right']

function sideType(row: DiffRow, side: Side): keyof typeof BACKGROUNDS {
  if (row.type === 'equal' || row.type === 'ignored') return row.type
  return side === 'left' ? 'delete' : 'insert'
}

watch(rows, () => {
  expanded.value = new Set()
})

watch(
  () => props.activeRow,
  async (index) => {
    if (index === null) return
    await nextTick()
    container.value
      ?.querySelector(`[data-row="${String(index)}"]`)
      ?.scrollIntoView({ block: 'center' })
  },
)
</script>

<template>
  <section class="card overflow-hidden" aria-label="Comparison result">
    <p v-if="!hasChanges" role="status" class="border-b border-line p-3 text-center text-sm">
      ✅ No differences found with the current options.
    </p>
    <div ref="container" class="max-h-[70vh] overflow-auto font-mono text-[13px] leading-6">
      <template v-if="view === 'split'">
        <template
          v-for="item in items"
          :key="item.kind === 'gap' ? `gap-${item.start}` : item.index"
        >
          <button
            v-if="item.kind === 'gap'"
            type="button"
            class="gap"
            @click="expanded.add(item.start)"
          >
            ⋯ Show {{ item.count }} unchanged lines
          </button>
          <div
            v-else
            :data-row="item.index"
            class="grid grid-cols-2 divide-x divide-line"
            :class="{ 'outline-2 -outline-offset-2 outline-indigo-500': item.index === activeRow }"
          >
            <div
              v-for="side in SIDES"
              :key="side"
              class="grid grid-cols-[3rem_1rem_minmax(0,1fr)]"
              :class="item.row[side] ? BACKGROUNDS[sideType(item.row, side)] : 'bg-slate-500/5'"
            >
              <template v-if="item.row[side]">
                <span class="gutter">{{ item.row[side].number }}</span>
                <span class="select-none">{{ SIGNS[sideType(item.row, side)] }}</span>
                <CodeLine
                  :line="item.row[side]"
                  :tokens="comparison[side]"
                  :mark-class="MARKS[side]"
                />
              </template>
            </div>
          </div>
        </template>
      </template>

      <template v-else>
        <template v-for="item in unified" :key="item.key">
          <button
            v-if="item.kind === 'gap'"
            type="button"
            class="gap"
            @click="expanded.add(item.start)"
          >
            ⋯ Show {{ item.count }} unchanged lines
          </button>
          <div
            v-else
            :data-row="item.index"
            class="grid grid-cols-[3rem_3rem_1rem_minmax(0,1fr)]"
            :class="[
              BACKGROUNDS[item.type],
              { 'outline-2 -outline-offset-2 outline-indigo-500': item.index === activeRow },
            ]"
          >
            <span class="gutter">{{ item.oldNumber }}</span>
            <span class="gutter">{{ item.newNumber }}</span>
            <span class="select-none">{{ SIGNS[item.type] }}</span>
            <CodeLine
              :line="item.line"
              :tokens="comparison[item.side]"
              :mark-class="MARKS[item.side]"
            />
          </div>
        </template>
      </template>
    </div>
  </section>
</template>
