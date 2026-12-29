import { describe, expect, it } from 'vitest'
import { compareTexts } from '../../diff'
import { collapseRows, findChangeStarts } from '../rows'
import { toUnified } from '../unified'

const lines = Array.from({ length: 20 }, (_, i) => `line ${String(i)}`)
const original = lines.join('\n')
const modified = lines.map((line, i) => (i === 10 ? 'changed' : line)).join('\n')
const { rows } = compareTexts(original, modified)

describe('findChangeStarts', () => {
  it('counts consecutive changes as one block', () => {
    expect(findChangeStarts(compareTexts('a\nb\nc', 'x\ny\nc').rows)).toEqual([0])
    expect(findChangeStarts(rows)).toEqual([10])
  })
})

describe('collapseRows', () => {
  it('keeps context around changes and hides the rest', () => {
    const items = collapseRows(rows, new Set())

    expect(items[0]).toEqual({ kind: 'gap', start: 0, count: 7 })
    expect(items.at(-1)).toEqual({ kind: 'gap', start: 14, count: 6 })
    expect(items).toHaveLength(9)
  })

  it('shows an expanded gap', () => {
    expect(collapseRows(rows, new Set([0, 14]))).toHaveLength(20)
  })
})

describe('toUnified', () => {
  it('lists removals before additions', () => {
    const items = compareTexts('a\nb', 'x\ny').rows.map(
      (row, index) => ({ kind: 'row', index, row }) as const,
    )

    expect(toUnified(items).map((item) => (item.kind === 'line' ? item.type : ''))).toEqual([
      'delete',
      'delete',
      'insert',
      'insert',
    ])
  })

  it('keeps gaps and unchanged lines', () => {
    const result = toUnified(collapseRows(rows, new Set()))

    expect(result[0]).toMatchObject({ kind: 'gap', key: 'gap-0' })
    expect(result[1]).toMatchObject({ type: 'equal', oldNumber: 8, newNumber: 8 })
  })
})
