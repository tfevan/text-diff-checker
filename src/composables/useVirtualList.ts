import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  shallowRef,
  watch,
} from 'vue'
import type { ComputedRef, ShallowRef } from 'vue'
import { findRange, getOffsets } from '@/core/view/virtual'
import type { Range } from '@/core/view/virtual'

const ESTIMATED_HEIGHT = 24
const FALLBACK_VIEWPORT = 600
const OVERSCAN = 12

export interface VirtualList {
  range: ComputedRef<Range>
  paddingTop: ComputedRef<number>
  paddingBottom: ComputedRef<number>
  onScroll: () => void
  scrollToIndex: (index: number) => Promise<void>
}

/** Renders only the visible rows. Rows may wrap, so heights are measured as they appear. */
export function useVirtualList(
  container: Readonly<ShallowRef<HTMLElement | null>>,
  keys: () => string[],
): VirtualList {
  const heights = shallowRef(new Map<string, number>())
  const scrollTop = ref(0)
  const viewport = ref(FALLBACK_VIEWPORT)
  let width = 0
  let observer: ResizeObserver | undefined

  const offsets = computed(() => getOffsets(keys(), heights.value, ESTIMATED_HEIGHT))
  const range = computed(() => findRange(offsets.value, scrollTop.value, viewport.value, OVERSCAN))

  const measure = (): void => {
    const next = new Map(heights.value)
    let changed = false

    for (const element of container.value?.querySelectorAll<HTMLElement>('[data-key]') ?? []) {
      const { key } = element.dataset
      const height = element.offsetHeight

      if (key && height > 0 && next.get(key) !== height) {
        next.set(key, height)
        changed = true
      }
    }

    if (changed) heights.value = next
  }

  const reset = (): void => {
    heights.value = new Map()
  }

  const onScroll = (): void => {
    scrollTop.value = container.value?.scrollTop ?? 0
  }

  const scrollToIndex = async (index: number): Promise<void> => {
    // The second pass corrects the estimate once the target row has been measured.
    for (let pass = 0; pass < 2; pass++) {
      const element = container.value
      if (!element) return

      element.scrollTop = Math.max((offsets.value[index] ?? 0) - viewport.value / 2, 0)
      onScroll()
      await nextTick()
      measure()
    }
  }

  onMounted(() => {
    measure()
    if (!container.value || typeof ResizeObserver === 'undefined') return

    observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      // A new width changes how lines wrap, which makes measured heights stale.
      if (entry.contentRect.width !== width) reset()
      width = entry.contentRect.width
      viewport.value = container.value?.clientHeight ?? FALLBACK_VIEWPORT
    })
    observer.observe(container.value)
  })
  onUpdated(measure)
  onBeforeUnmount(() => observer?.disconnect())
  watch(keys, reset)

  return {
    range,
    paddingTop: computed(() => offsets.value[range.value.start] ?? 0),
    paddingBottom: computed(
      () => (offsets.value.at(-1) ?? 0) - (offsets.value[range.value.end] ?? 0),
    ),
    onScroll,
    scrollToIndex,
  }
}
