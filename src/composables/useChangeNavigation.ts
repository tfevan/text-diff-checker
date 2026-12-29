import { computed, ref, watch } from 'vue'
import type { ComputedRef, Ref } from 'vue'
import type { DiffRow } from '@/core/diff'
import { findChangeStarts } from '@/core/view/rows'

export interface ChangeNavigation {
  total: ComputedRef<number>
  position: Ref<number>
  activeRow: ComputedRef<number | null>
  next: () => void
  previous: () => void
}

export function useChangeNavigation(rows: () => DiffRow[]): ChangeNavigation {
  const starts = computed(() => findChangeStarts(rows()))
  const position = ref(-1)

  watch(starts, () => {
    position.value = -1
  })

  const move = (step: number): void => {
    const count = starts.value.length
    if (count === 0) return

    const from = position.value === -1 && step < 0 ? 0 : position.value
    position.value = (from + step + count) % count
  }

  return {
    total: computed(() => starts.value.length),
    position,
    activeRow: computed(() => starts.value[position.value] ?? null),
    next: () => {
      move(1)
    },
    previous: () => {
      move(-1)
    },
  }
}
