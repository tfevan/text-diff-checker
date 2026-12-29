import { buildComparison } from '@/core/comparison'
import type { ComparisonInput } from '@/core/comparison'

addEventListener('message', (event: MessageEvent<ComparisonInput>) => {
  postMessage(buildComparison(event.data))
})
