<script setup lang="ts">
import { computed } from 'vue'
import type { DiffLine } from '@/core/diff'
import type { Token } from '@/core/highlight/highlight'
import { mergeSegments } from '@/core/highlight/merge'

const props = defineProps<{ line: DiffLine; tokens: Token[][]; markClass: string }>()

const pieces = computed(() =>
  mergeSegments(props.line.segments, props.tokens[props.line.number - 1]),
)
</script>

<template>
  <code class="min-w-0 px-3 break-words whitespace-pre-wrap"
    ><span
      v-for="(piece, index) in pieces"
      :key="index"
      :class="[piece.className, piece.changed ? markClass : '']"
      >{{ piece.value }}</span
    ></code
  >
</template>
