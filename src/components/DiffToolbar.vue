<script setup lang="ts">
import type { DiffOptions } from '@/core/diff'
import { LANGUAGE_LABELS } from '@/core/highlight/languages'
import type { Language, LanguageChoice } from '@/core/highlight/languages'

export type ViewMode = 'split' | 'unified'

defineProps<{ detected: Language }>()

const options = defineModel<DiffOptions>('options', { required: true })
const view = defineModel<ViewMode>('view', { required: true })
const language = defineModel<LanguageChoice>('language', { required: true })
const collapse = defineModel<boolean>('collapse', { required: true })

const toggles = [
  { key: 'ignoreWhitespace', label: 'Ignore whitespace' },
  { key: 'ignoreCase', label: 'Ignore case' },
  { key: 'ignoreBlankLines', label: 'Ignore blank lines' },
] as const

function update(change: Partial<DiffOptions>): void {
  Object.assign(options.value, change)
}

function isChecked(event: Event): boolean {
  return (event.target as HTMLInputElement).checked
}
</script>

<template>
  <div class="card flex flex-wrap items-center gap-x-5 gap-y-3 p-3 text-sm">
    <div role="group" aria-label="View mode" class="flex rounded-lg border border-line p-0.5">
      <button
        v-for="mode in ['split', 'unified'] as const"
        :key="mode"
        type="button"
        class="rounded-md px-3 py-1 capitalize"
        :class="view === mode ? 'bg-indigo-600 text-white' : ''"
        :aria-pressed="view === mode"
        @click="view = mode"
      >
        {{ mode }}
      </button>
    </div>

    <label class="flex items-center gap-2">
      Highlight
      <select
        class="btn"
        :value="options.precision"
        @change="
          update({
            precision: ($event.target as HTMLSelectElement).value as DiffOptions['precision'],
          })
        "
      >
        <option value="word">Words</option>
        <option value="char">Characters</option>
      </select>
    </label>

    <label class="flex items-center gap-2">
      Language
      <select v-model="language" class="btn">
        <option v-for="(label, value) in LANGUAGE_LABELS" :key="value" :value="value">
          {{ label }}
        </option>
      </select>
      <span v-if="language === 'auto'" class="text-xs text-slate-500">
        {{ LANGUAGE_LABELS[detected] }}
      </span>
    </label>

    <label v-for="toggle in toggles" :key="toggle.key" class="flex items-center gap-1.5">
      <input
        type="checkbox"
        class="accent-indigo-600"
        :checked="options[toggle.key]"
        @change="update({ [toggle.key]: isChecked($event) })"
      />
      {{ toggle.label }}
    </label>

    <label class="flex items-center gap-1.5">
      <input v-model="collapse" type="checkbox" class="accent-indigo-600" />
      Collapse unchanged
    </label>
  </div>
</template>
