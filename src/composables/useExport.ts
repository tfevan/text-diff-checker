import { ref } from 'vue'
import type { Ref } from 'vue'
import type { DiffResult } from '@/core/diff'
import { createPatch } from '@/core/export/patch'
import { createHtmlReport } from '@/core/export/report'

export interface ExportActions {
  message: Ref<string>
  copyPatch: () => Promise<void>
  downloadPatch: () => void
  downloadReport: () => void
}

export function useExport(
  texts: () => { original: string; modified: string },
  result: () => DiffResult,
): ExportActions {
  const message = ref('')

  const patch = (): string => {
    const { original, modified } = texts()
    const output = createPatch(original, modified)
    message.value = output ? '' : 'The texts are identical, so there is no patch.'

    return output
  }

  const download = (content: string, name: string, type: string): void => {
    const url = URL.createObjectURL(new Blob([content], { type }))
    const link = document.createElement('a')
    link.href = url
    link.download = name
    link.click()
    URL.revokeObjectURL(url)
  }

  return {
    message,
    copyPatch: async () => {
      const output = patch()
      if (!output) return

      try {
        await navigator.clipboard.writeText(output)
        message.value = 'Patch copied.'
      } catch {
        message.value = 'Clipboard access was blocked. Download the patch instead.'
      }
    },
    downloadPatch: () => {
      const output = patch()
      if (output) download(output, 'changes.patch', 'text/x-diff')
    },
    downloadReport: () => {
      message.value = ''
      download(createHtmlReport(result()), 'diff-report.html', 'text/html')
    },
  }
}
