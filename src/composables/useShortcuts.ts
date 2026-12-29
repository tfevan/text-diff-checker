import { onBeforeUnmount, onMounted } from 'vue'

/** Binds Alt + key combinations, keyed by `KeyboardEvent.code`. */
export function useShortcuts(shortcuts: Record<string, () => void>): void {
  const onKeydown = (event: KeyboardEvent): void => {
    if (!event.altKey || event.ctrlKey || event.metaKey) return

    const action = shortcuts[event.code]
    if (!action) return

    event.preventDefault()
    action()
  }

  onMounted(() => {
    window.addEventListener('keydown', onKeydown)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown)
  })
}
