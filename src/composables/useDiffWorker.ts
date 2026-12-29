import { onScopeDispose, ref, shallowRef } from 'vue'
import type { Ref, ShallowRef } from 'vue'
import type { Comparison, ComparisonInput } from '@/core/comparison'
import DiffWorker from '@/workers/diff.worker?worker'

const EMPTY: Comparison = {
  result: {
    rows: [],
    stats: { added: 0, removed: 0, modified: 0, unchanged: 0, similarity: 100 },
  },
  left: [],
  right: [],
  language: 'plaintext',
}

export interface DiffWorkerState {
  comparison: ShallowRef<Comparison>
  isBusy: Ref<boolean>
  error: Ref<string>
  run: (input: ComparisonInput) => void
}

export function useDiffWorker(): DiffWorkerState {
  const comparison = shallowRef(EMPTY)
  const isBusy = ref(false)
  const error = ref('')
  let worker: Worker | null = null

  const stop = (): void => {
    worker?.terminate()
    worker = null
  }

  const start = (): Worker => {
    const created = new DiffWorker()
    created.onmessage = (event: MessageEvent<Comparison>) => {
      comparison.value = event.data
      isBusy.value = false
    }
    created.onerror = () => {
      error.value = 'These texts could not be compared.'
      isBusy.value = false
      stop()
    }

    return created
  }

  const run = (input: ComparisonInput): void => {
    // A running comparison is already outdated, so cancel it instead of queueing behind it.
    if (isBusy.value) stop()
    worker ??= start()

    isBusy.value = true
    error.value = ''
    worker.postMessage(input)
  }

  onScopeDispose(stop)

  return { comparison, isBusy, error, run }
}
