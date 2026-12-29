import type { DiffRow } from '../diff'

export type ViewItem =
  { kind: 'row'; index: number; row: DiffRow } | { kind: 'gap'; start: number; count: number }

export function isChange(row: DiffRow): boolean {
  return row.type !== 'equal' && row.type !== 'ignored'
}

/** Row indexes where each block of consecutive changes begins. */
export function findChangeStarts(rows: DiffRow[]): number[] {
  return rows.flatMap((row, index) => {
    const previous = rows[index - 1]
    return isChange(row) && !(previous && isChange(previous)) ? [index] : []
  })
}

/** Hides long unchanged runs, keeping some context around every change. */
export function collapseRows(
  rows: DiffRow[],
  expanded: ReadonlySet<number>,
  context = 3,
): ViewItem[] {
  const visible = new Set<number>()

  rows.forEach((row, index) => {
    if (!isChange(row)) return
    for (let i = index - context; i <= index + context; i++) visible.add(i)
  })

  const items: ViewItem[] = []
  const toRow = (index: number, row: DiffRow): ViewItem => ({ kind: 'row', index, row })
  let hidden: ViewItem[] = []
  let start = 0

  const flush = (): void => {
    // A gap that hides a single line saves no space.
    if (hidden.length > 1 && !expanded.has(start)) {
      items.push({ kind: 'gap', start, count: hidden.length })
    } else {
      items.push(...hidden)
    }
    hidden = []
  }

  rows.forEach((row, index) => {
    if (visible.has(index)) {
      flush()
      items.push(toRow(index, row))
    } else {
      if (hidden.length === 0) start = index
      hidden.push(toRow(index, row))
    }
  })
  flush()

  return items
}
