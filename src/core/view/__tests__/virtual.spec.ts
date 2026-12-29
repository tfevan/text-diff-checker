import { describe, expect, it } from 'vitest'
import { findIndex, findRange, getOffsets } from '../virtual'

const keys = Array.from({ length: 100 }, (_, i) => String(i))
const offsets = getOffsets(keys, new Map([['0', 48]]), 24)

describe('virtual list math', () => {
  it('uses measured heights and estimates the rest', () => {
    expect(offsets.slice(0, 3)).toEqual([0, 48, 72])
    expect(offsets).toHaveLength(101)
  })

  it('finds the item at a position', () => {
    expect(findIndex(offsets, 0)).toBe(0)
    expect(findIndex(offsets, 47)).toBe(0)
    expect(findIndex(offsets, 48)).toBe(1)
    expect(findIndex(offsets, 99_999)).toBe(99)
    expect(findIndex([0], 10)).toBe(0)
  })

  it('clamps the rendered range to the list', () => {
    expect(findRange(offsets, 0, 100, 5)).toEqual({ start: 0, end: 9 })
    expect(findRange(offsets, 99_999, 100, 5)).toEqual({ start: 94, end: 100 })
  })
})
