import type { DiffLine } from '../diff'
import { isChange } from './rows'
import type { ViewItem } from './rows'

export type Side = 'left' | 'right'

export type UnifiedItem =
  | {
      kind: 'line'
      key: string
      index: number
      type: 'equal' | 'insert' | 'delete' | 'ignored'
      side: Side
      oldNumber: number | null
      newNumber: number | null
      line: DiffLine
    }
  | { kind: 'gap'; key: string; start: number; count: number }

/** Lists all removals of a change block before its additions, like `git diff`. */
export function toUnified(items: ViewItem[]): UnifiedItem[] {
  const result: UnifiedItem[] = []
  let removed: UnifiedItem[] = []
  let added: UnifiedItem[] = []

  const flush = (): void => {
    result.push(...removed, ...added)
    removed = []
    added = []
  }

  for (const item of items) {
    if (item.kind === 'gap') {
      flush()
      result.push({ ...item, key: `gap-${String(item.start)}` })
      continue
    }

    const { index, row } = item
    const base = { kind: 'line' as const, index }

    if (isChange(row)) {
      if (row.left) {
        removed.push({
          ...base,
          key: `${String(index)}-l`,
          type: 'delete',
          side: 'left',
          oldNumber: row.left.number,
          newNumber: null,
          line: row.left,
        })
      }
      if (row.right) {
        added.push({
          ...base,
          key: `${String(index)}-r`,
          type: 'insert',
          side: 'right',
          oldNumber: null,
          newNumber: row.right.number,
          line: row.right,
        })
      }
      continue
    }

    flush()
    const line = row.right ?? row.left
    if (!line) continue

    result.push({
      ...base,
      key: String(index),
      type: row.type === 'ignored' ? 'ignored' : 'equal',
      side: row.right ? 'right' : 'left',
      oldNumber: row.left?.number ?? null,
      newNumber: row.right?.number ?? null,
      line,
    })
  }
  flush()

  return result
}
