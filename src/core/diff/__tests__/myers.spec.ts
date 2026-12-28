import { describe, expect, it } from 'vitest'
import { diffSequences } from '../myers'

/** Textbook dynamic programming LCS, used as an independent reference. */
function lcsLength(a: string[], b: string[]): number {
  let previous = new Array<number>(b.length + 1).fill(0)

  for (const item of a) {
    const current = [0]
    b.forEach((other, j) => {
      current.push(
        item === other ? (previous[j] ?? 0) + 1 : Math.max(current[j] ?? 0, previous[j + 1] ?? 0),
      )
    })
    previous = current
  }

  return previous[b.length] ?? 0
}

/** Deterministic generator so that a failure is always reproducible. */
function createRandom(seed: number): (max: number) => number {
  let state = seed
  return (max) => {
    state = (state * 48271) % 2147483647
    return state % max
  }
}

describe('diffSequences', () => {
  it('returns no operations for two empty sequences', () => {
    expect(diffSequences([], [])).toEqual([])
  })

  it('handles pure insertions and deletions', () => {
    expect(diffSequences([], ['a']).map((op) => op.type)).toEqual(['insert'])
    expect(diffSequences(['a'], []).map((op) => op.type)).toEqual(['delete'])
  })

  it('replaces everything when nothing is shared', () => {
    expect(diffSequences(['a'], ['b']).map((op) => op.type)).toEqual(['delete', 'insert'])
  })

  it('produces a minimal, lossless edit script for random input', () => {
    const random = createRandom(42)
    const sample = (): string[] =>
      Array.from({ length: random(30) }, () => 'abcd'.charAt(random(4)))

    for (let round = 0; round < 2000; round++) {
      const a = sample()
      const b = sample()
      const operations = diffSequences(a, b)

      const rebuiltA = operations.filter((op) => op.type !== 'insert').map((op) => a[op.oldIndex])
      const rebuiltB = operations.filter((op) => op.type !== 'delete').map((op) => b[op.newIndex])
      const equal = operations.filter((op) => op.type === 'equal')

      expect(rebuiltA).toEqual(a)
      expect(rebuiltB).toEqual(b)
      expect(equal.every((op) => a[op.oldIndex] === b[op.newIndex])).toBe(true)
      expect(equal).toHaveLength(lcsLength(a, b))
    }
  })
})
