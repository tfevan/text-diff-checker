import { ref, watchEffect } from 'vue'
import type { Ref } from 'vue'

const STORAGE_KEY = 'theme'

function initialDark(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return saved === 'dark'
  } catch {
    // Storage can be blocked; fall back to the system preference.
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function useTheme(): { isDark: Ref<boolean>; toggle: () => void } {
  const isDark = ref(initialDark())

  watchEffect(() => {
    document.documentElement.classList.toggle('dark', isDark.value)
  })

  const toggle = (): void => {
    isDark.value = !isDark.value

    try {
      localStorage.setItem(STORAGE_KEY, isDark.value ? 'dark' : 'light')
    } catch {
      // The choice simply will not be remembered.
    }
  }

  return { isDark, toggle }
}
