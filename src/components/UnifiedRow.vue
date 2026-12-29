<script setup lang="ts">
import type { Comparison } from '@/core/comparison'
import type { UnifiedItem } from '@/core/view/unified'
import CodeLine from './CodeLine.vue'
import { BACKGROUNDS, MARKS, SIGN_LABELS, SIGNS } from './rowStyles'

defineProps<{ item: Extract<UnifiedItem, { kind: 'line' }>; comparison: Comparison }>()
</script>

<template>
  <div class="grid grid-cols-[3rem_3rem_1rem_minmax(0,1fr)]" :class="BACKGROUNDS[item.type]">
    <span class="gutter">{{ item.oldNumber }}</span>
    <span class="gutter">{{ item.newNumber }}</span>
    <span class="select-none" :aria-label="SIGN_LABELS[item.type] || undefined">
      {{ SIGNS[item.type] }}
    </span>
    <CodeLine :line="item.line" :tokens="comparison[item.side]" :mark-class="MARKS[item.side]" />
  </div>
</template>
