import { diffSequences } from '../diff/myers'
import type { DiffOperation, OperationType } from '../diff'

const CONTEXT = 3
const PREFIX: Record<OperationType, string> = { equal: ' ', insert: '+', delete: '-' }

/** Lines keep their terminators, so a missing final newline is compared like any other change. */
function toLines(text: string): string[] {
  return text.match(/[^\n]*\n|[^\n]+$/g) ?? []
}

/**
 * Builds a unified diff that `git apply` accepts. It always compares the exact text,
 * because a patch made with "ignore" options would not apply.
 * Returns an empty string when the texts are identical.
 */
export function createPatch(original: string, modified: string, fileName = 'text.txt'): string {
  const before = toLines(original)
  const after = toLines(modified)
  const operations = diffSequences(before, after)
  const hunks = findHunks(operations)
  if (hunks.length === 0) return ''

  const output = [`--- a/${fileName}\n`, `+++ b/${fileName}\n`]
  let oldLine = 0
  let newLine = 0
  let cursor = 0

  const advance = ({ type }: DiffOperation): void => {
    if (type !== 'insert') oldLine++
    if (type !== 'delete') newLine++
  }

  for (const [start, end] of hunks) {
    operations.slice(cursor, start).forEach(advance)
    cursor = end

    const hunk = operations.slice(start, end)
    const oldCount = hunk.filter((op) => op.type !== 'insert').length
    const newCount = hunk.filter((op) => op.type !== 'delete').length
    output.push(`@@ -${range(oldLine, oldCount)} +${range(newLine, newCount)} @@\n`)

    for (const operation of hunk) {
      const { type, oldIndex, newIndex } = operation
      const line = (type === 'insert' ? after[newIndex] : before[oldIndex]) ?? ''
      const end = line.endsWith('\n') ? '' : '\n\\ No newline at end of file\n'
      output.push(PREFIX[type] + line + end)
      advance(operation)
    }
  }

  return output.join('')
}

/** A hunk that is empty on one side refers to the line before it. */
function range(preceding: number, count: number): string {
  return `${String(count === 0 ? preceding : preceding + 1)},${String(count)}`
}

/** Operation ranges covering each change plus context, merged when they touch. */
function findHunks(operations: DiffOperation[]): [start: number, end: number][] {
  const hunks: [number, number][] = []

  operations.forEach(({ type }, index) => {
    if (type === 'equal') return

    const start = Math.max(index - CONTEXT, 0)
    const end = Math.min(index + CONTEXT + 1, operations.length)
    const last = hunks.at(-1)

    if (last && start <= last[1]) last[1] = end
    else hunks.push([start, end])
  })

  return hunks
}
