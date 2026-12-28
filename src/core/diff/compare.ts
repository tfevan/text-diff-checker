import { diffInline } from './inline'
import { diffSequences } from './myers'
import { normalize } from './normalize'
import { splitLines } from './tokenize'
import type { DiffLine, DiffOptions, DiffResult, DiffRow, DiffStats, RowType } from './types'

export const DEFAULT_OPTIONS: Readonly<DiffOptions> = {
  ignoreWhitespace: false,
  ignoreCase: false,
  ignoreBlankLines: false,
  precision: 'word',
}

interface SourceLine {
  number: number
  text: string
}

export function compareTexts(
  original: string,
  modified: string,
  options: DiffOptions = DEFAULT_OPTIONS,
): DiffResult {
  const before = toSourceLines(original)
  const after = toSourceLines(modified)
  const isCompared = (line: SourceLine): boolean =>
    !options.ignoreBlankLines || line.text.trim() !== ''

  const rows = buildRows(before.filter(isCompared), after.filter(isCompared), options)
  const stats = computeStats(rows)

  return {
    rows: options.ignoreBlankLines
      ? restoreIgnored(
          rows,
          before.filter((line) => !isCompared(line)),
          after.filter((line) => !isCompared(line)),
        )
      : rows,
    stats,
  }
}

function toSourceLines(text: string): SourceLine[] {
  return splitLines(text).map((line, index) => ({ number: index + 1, text: line }))
}

function buildRows(before: SourceLine[], after: SourceLine[], options: DiffOptions): DiffRow[] {
  const operations = diffSequences(
    before.map((line) => normalize(line.text, options)),
    after.map((line) => normalize(line.text, options)),
  )

  const rows: DiffRow[] = []
  let removed: SourceLine[] = []
  let added: SourceLine[] = []

  const flush = (): void => {
    for (let i = 0; i < Math.max(removed.length, added.length); i++) {
      rows.push(changedRow(removed[i], added[i], options))
    }
    removed = []
    added = []
  }

  for (const { type, oldIndex, newIndex } of operations) {
    const oldLine = before[oldIndex]
    const newLine = after[newIndex]

    if (type === 'equal') {
      flush()
      rows.push(plainRow('equal', oldLine, newLine))
    } else if (oldLine) {
      removed.push(oldLine)
    } else if (newLine) {
      added.push(newLine)
    }
  }
  flush()

  return rows
}

function changedRow(
  oldLine: SourceLine | undefined,
  newLine: SourceLine | undefined,
  options: DiffOptions,
): DiffRow {
  if (!oldLine) return plainRow('insert', undefined, newLine)
  if (!newLine) return plainRow('delete', oldLine, undefined)

  const inline = diffInline(oldLine.text, newLine.text, options)

  return {
    type: 'modify',
    left: { number: oldLine.number, segments: inline.left },
    right: { number: newLine.number, segments: inline.right },
  }
}

function plainRow(type: RowType, oldLine?: SourceLine, newLine?: SourceLine): DiffRow {
  const toLine = (line?: SourceLine): DiffLine | null =>
    line ? { number: line.number, segments: [{ value: line.text, changed: false }] } : null

  return { type, left: toLine(oldLine), right: toLine(newLine) }
}

/** Puts skipped blank lines back at their original positions so nothing disappears. */
function restoreIgnored(rows: DiffRow[], before: SourceLine[], after: SourceLine[]): DiffRow[] {
  const result: DiffRow[] = []
  let i = 0
  let j = 0

  const emitUntil = (oldLimit: number, newLimit: number): void => {
    for (;;) {
      const nextOld = before[i]
      const nextNew = after[j]
      const oldLine = nextOld && nextOld.number < oldLimit ? nextOld : undefined
      const newLine = nextNew && nextNew.number < newLimit ? nextNew : undefined
      if (!oldLine && !newLine) return

      if (oldLine) i++
      if (newLine) j++
      result.push(plainRow('ignored', oldLine, newLine))
    }
  }

  for (const row of rows) {
    emitUntil(row.left?.number ?? 0, row.right?.number ?? 0)
    result.push(row)
  }
  emitUntil(Infinity, Infinity)

  return result
}

function computeStats(rows: DiffRow[]): DiffStats {
  const count = (type: RowType): number => rows.filter((row) => row.type === type).length
  const unchanged = count('equal')
  const totalLines = rows.reduce(
    (total, row) => total + Number(row.left !== null) + Number(row.right !== null),
    0,
  )

  return {
    added: count('insert'),
    removed: count('delete'),
    modified: count('modify'),
    unchanged,
    similarity: totalLines === 0 ? 100 : Math.floor((unchanged * 200) / totalLines),
  }
}
