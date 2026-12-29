import { computed, reactive, ref, shallowRef, watch } from 'vue'
import type { ComputedRef, Ref, ShallowRef } from 'vue'
import { compareTexts, DEFAULT_OPTIONS } from '@/core/diff'
import type { DiffOptions, DiffResult } from '@/core/diff'
import { splitLines } from '@/core/diff/tokenize'
import { highlightLines } from '@/core/highlight/highlight'
import type { Token } from '@/core/highlight/highlight'
import { detectLanguage } from '@/core/highlight/languages'
import type { Language, LanguageChoice } from '@/core/highlight/languages'

const DEBOUNCE_MS = 200

export interface Comparison {
  result: DiffResult
  left: Token[][]
  right: Token[][]
  language: Language
}

export interface DiffState {
  original: Ref<string>
  modified: Ref<string>
  options: DiffOptions
  language: Ref<LanguageChoice>
  comparison: ShallowRef<Comparison>
  isEmpty: ComputedRef<boolean>
  swap: () => void
  clear: () => void
}

export function useDiff(): DiffState {
  const original = ref('')
  const modified = ref('')
  const options = reactive<DiffOptions>({ ...DEFAULT_OPTIONS })
  const language = ref<LanguageChoice>('auto')

  const build = (): Comparison => {
    const resolved =
      language.value === 'auto' ? detectLanguage(modified.value || original.value) : language.value
    const highlight = (text: string): Token[][] =>
      highlightLines(splitLines(text).join('\n'), resolved)

    return {
      result: compareTexts(original.value, modified.value, options),
      left: highlight(original.value),
      right: highlight(modified.value),
      language: resolved,
    }
  }

  const comparison = shallowRef(build())

  watch([original, modified, language, options], (_value, _previous, onCleanup) => {
    const timer = setTimeout(() => {
      comparison.value = build()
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
