<script setup lang="ts">
import type { Comparison } from '@/core/comparison'
import type { DiffRow } from '@/core/diff'
import type { Side } from '@/core/view/unified'
import CodeLine from './CodeLine.vue'
import { BACKGROUNDS, MARKS, SIGN_LABELS, SIGNS } from './rowStyles'

const props = defineProps<{ row: DiffRow; comparison: Comparison }>()

const SIDES: Side[] = ['left', 'right']

function sideType(side: Side): keyof typeof BACKGROUNDS {
  const { type } = props.row
  if (type === 'equal' || type === 'ignored') return type

  return side === 'left' ? 'delete' : 'insert'
}
</script>

<template>
  <div class="grid grid-cols-2 divide-x divide-line">
    <div
      v-for="side in SIDES"
      :key="side"
      class="grid grid-cols-[3rem_1rem_minmax(0,1fr)]"
      :class="row[side] ? BACKGROUNDS[sideType(side)] : 'bg-slate-500/5'"
    >
      <template v-if="row[side]">
        <span class="gutter">{{ row[side].number }}</span>
        <span class="select-none" :aria-label="SIGN_LABELS[sideType(side)] || undefined">
          {{ SIGNS[sideType(side)] }}
        </span>
        <CodeLine :line="row[side]" :tokens="comparison[side]" :mark-class="MARKS[side]" />
      </template>
    </div>
  </div>
</template>
