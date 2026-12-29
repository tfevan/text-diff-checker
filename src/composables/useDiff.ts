import { computed, reactive, ref, watch } from 'vue'
import type { ComputedRef, Ref, ShallowRef } from 'vue'
import type { Comparison } from '@/core/comparison'
import { DEFAULT_OPTIONS } from '@/core/diff'
import type { DiffOptions } from '@/core/diff'
import type { LanguageChoice } from '@/core/highlight/labels'
import { useDiffWorker } from './useDiffWorker'

const DEBOUNCE_MS = 200

export interface DiffState {
  original: Ref<string>
  modified: Ref<string>
  options: DiffOptions
  language: Ref<LanguageChoice>
  comparison: ShallowRef<Comparison>
  isBusy: Ref<boolean>
  error: Ref<string>
  isEmpty: ComputedRef<boolean>
  swap: () => void
  clear: () => void
}

export function useDiff(): DiffState {
  const original = ref('')
  const modified = ref('')
  const options = reactive<DiffOptions>({ ...DEFAULT_OPTIONS })
  const language = ref<LanguageChoice>('auto')
  const { comparison, isBusy, error, run } = useDiffWorker()

  watch([original, modified, language, options], (_value, _previous, onCleanup) => {
    const timer = setTimeout(() => {
      run({
        original: original.value,
        modified: modified.value,
        // A reactive proxy cannot be cloned into a worker.
        options: { ...options },
        language: language.value,
      })
    }, DEBOUNCE_MS)
    onCleanup(() => {
      clearTimeout(timer)
    })
  })

  return {
    original,
    modified,
    options,
    language,
    comparison,
    isBusy,
    error,
    isEmpty: computed(() => original.value === '' && modified.value === ''),
    swap: () => {
      ;[original.value, modified.value] = [modified.value, original.value]
    },
    clear: () => {
      original.value = ''
      modified.value = ''
    },
  }
}
