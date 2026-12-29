<script setup lang="ts">
defineProps<{ message: string; disabled: boolean }>()
defineEmits<{ copy: []; patch: []; report: [] }>()
</script>

<template>
  <div class="flex flex-wrap items-center justify-end gap-2">
    <span role="status" class="mr-auto text-sm text-slate-500">{{ message }}</span>
    <button type="button" class="btn" :disabled="disabled" @click="$emit('copy')">
      Copy patch
    </button>
    <button type="button" class="btn" :disabled="disabled" @click="$emit('patch')">
      Download .patch
    </button>
    <button type="button" class="btn" :disabled="disabled" @click="$emit('report')">
      HTML report
    </button>
  </div>
</template>
