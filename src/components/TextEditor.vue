<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { splitLines } from '@/core/diff/tokenize'
import { readTextFile } from '@/core/file'

defineProps<{ label: string; placeholder: string }>()

const text = defineModel<string>({ required: true })
const id = useId()
const error = ref('')
const isDragging = ref(false)
const lineCount = computed(() => splitLines(text.value).length)

async function load(file: File | undefined): Promise<void> {
  if (!file) return

  try {
    text.value = await readTextFile(file)
    error.value = ''
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Could not read the file.'
  }
}

function onPick(event: Event): void {
  const input = event.target as HTMLInputElement
  void load(input.files?.[0])
  input.value = ''
}

function onDrop(event: DragEvent): void {
  isDragging.value = false
  void load(event.dataTransfer?.files[0])
}
</script>

<template>
  <section
    class="card overflow-hidden transition"
    :class="{ 'ring-2 ring-indigo-500': isDragging }"
    @dragover.prevent="isDragging = true"
    @dragleave="isDragging = false"
    @drop.prevent="onDrop"
  >
    <div class="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5">
      <label :for="id" class="text-sm font-semibold">{{ label }}</label>
      <div class="flex items-center gap-2">
        <span class="text-xs text-slate-500">{{ lineCount }} lines</span>
        <label class="btn cursor-pointer focus-within:ring-2 focus-within:ring-indigo-500">
          Upload
          <input type="file" class="sr-only" @change="onPick" />
        </label>
        <button type="button" class="btn" :disabled="!text" @click="text = ''">Clear</button>
      </div>
    </div>
    <textarea
      :id="id"
      v-model="text"
      :placeholder="placeholder"
      spellcheck="false"
      class="block h-56 w-full resize-y bg-transparent p-4 font-mono text-[13px] leading-6 outline-none focus-visible:bg-indigo-500/5"
    ></textarea>
    <p v-if="error" role="alert" class="px-4 pb-3 text-sm text-rose-600">{{ error }}</p>
  </section>
</template>
