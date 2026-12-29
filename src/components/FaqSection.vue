<script setup lang="ts">
import { FAQS } from '@/faq'
</script>

<template>
  <section aria-labelledby="faq-title" class="mx-auto w-full max-w-3xl pt-10">
    <h2 id="faq-title" class="mb-4 text-center text-2xl font-semibold tracking-tight">
      Frequently asked questions
    </h2>
    <div class="flex flex-col gap-2">
      <details v-for="faq in FAQS" :key="faq.question" class="card group px-4 py-3">
        <summary class="flex cursor-pointer list-none items-center justify-between gap-3">
          <h3 class="font-medium">{{ faq.question }}</h3>
          <span class="text-indigo-500 transition group-open:rotate-45" aria-hidden="true">+</span>
        </summary>
        <p class="pt-2 text-sm text-slate-600 dark:text-slate-400">{{ faq.answer }}</p>
      </details>
    </div>
  </section>
</template>
