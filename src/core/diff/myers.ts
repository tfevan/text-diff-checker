/**
 * Myers' O(ND) diff in its linear-space, divide and conquer form.
 * @see http://www.xmailserver.org/diff2.pdf
 */
import type { DiffOperation } from './types'

interface Range {
  aStart: number
  aEnd: number
  bStart: number
  bEnd: number
}

type Point = [x: number, y: number]

export function diffSequences(a: readonly string[], b: readonly string[]): DiffOperation[] {
  const operations: DiffOperation[] = []
  compareRange(a, b, { aStart: 0, aEnd: a.length, bStart: 0, bEnd: b.length }, operations)

  return operations
}

function compareRange(
  a: readonly string[],
  b: readonly string[],
  range: Range,
  out: DiffOperation[],
): void {
  let { aStart, aEnd, bStart, bEnd } = range

  while (aStart < aEnd && bStart < bEnd && a[aStart] === b[bStart]) {
    out.push({ type: 'equal', oldIndex: aStart++, newIndex: bStart++ })
  }

  let suffix = 0
  while (
    aStart < aEnd - suffix &&
    bStart < bEnd - suffix &&
    a[aEnd - suffix - 1] === b[bEnd - suffix - 1]
  ) {
    suffix++
  }
  aEnd -= suffix
  bEnd -= suffix

  const bothHaveItems = aStart < aEnd && bStart < bEnd
  const split = bothHaveItems ? findSplit(a, b, { aStart, aEnd, bStart, bEnd }) : null

  if (split) {
    const [x, y] = split
    compareRange(a, b, { aStart, aEnd: x, bStart, bEnd: y }, out)
    compareRange(a, b, { aStart: x, aEnd, bStart: y, bEnd }, out)
  } else {
    for (let i = aStart; i < aEnd; i++) out.push({ type: 'delete', oldIndex: i, newIndex: -1 })
    for (let j = bStart; j < bEnd; j++) out.push({ type: 'insert', oldIndex: -1, newIndex: j })
  }

  for (let i = 0; i < suffix; i++) {
    out.push({ type: 'equal', oldIndex: aEnd + i, newIndex: bEnd + i })
  }
}

/** Finds where the forward and backward edit paths meet, or null if nothing is shared. */
function findSplit(a: readonly string[], b: readonly string[], range: Range): Point | null {
  const { aStart, aEnd, bStart, bEnd } = range
  const n = aEnd - aStart
  const m = bEnd - bStart
  const max = Math.ceil((n + m) / 2)
  const size = 2 * max + 2
  const delta = n - m
  const isOdd = delta % 2 !== 0

  const forward = new Int32Array(size).fill(-1)
  const backward = new Int32Array(size).fill(-1)
  forward[max + 1] = 0
  backward[max + 1] = 0

  // Diagonals that have left the grid are trimmed from later iterations.
  const trim = { forwardStart: 0, forwardEnd: 0, backwardStart: 0, backwardEnd: 0 }

  const step = (paths: Int32Array, k: number, d: number): number => {
    const left = paths[max + k - 1] ?? -1
    const right = paths[max + k + 1] ?? -1
    return k === -d || (k !== d && left < right) ? right : left + 1
  }

  for (let d = 0; d < max; d++) {
    for (let k = -d + trim.forwardStart; k <= d - trim.forwardEnd; k += 2) {
      let x = step(forward, k, d)
      let y = x - k
      while (x < n && y < m && a[aStart + x] === b[bStart + y]) {
        x++
        y++
      }
      forward[max + k] = x

      if (x > n) trim.forwardEnd += 2
      else if (y > m) trim.forwardStart += 2
      else if (isOdd) {
        const reached = backward[max + delta - k] ?? -1
        if (reached !== -1 && x >= n - reached) return [aStart + x, bStart + y]
      }
    }

    for (let k = -d + trim.backwardStart; k <= d - trim.backwardEnd; k += 2) {
      let x = step(backward, k, d)
      let y = x - k
      while (x < n && y < m && a[aEnd - x - 1] === b[bEnd - y - 1]) {
        x++
        y++
      }
      backward[max + k] = x

      if (x > n) trim.backwardEnd += 2
      else if (y > m) trim.backwardStart += 2
      else if (!isOdd) {
        const reached = forward[max + delta - k] ?? -1
        if (reached !== -1 && reached >= n - x) {
          return [aStart + reached, bStart + reached - (delta - k)]
        }
      }
    }
  }

  return null
}
