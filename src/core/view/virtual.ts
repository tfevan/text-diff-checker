export interface Range {
  start: number
  /** Exclusive. */
  end: number
}

/** Top position of every item, followed by the total height. */
export function getOffsets(
  keys: readonly string[],
  heights: ReadonlyMap<string, number>,
  estimate: number,
): number[] {
  const offsets = [0]
  let total = 0

  for (const key of keys) {
    total += heights.get(key) ?? estimate
    offsets.push(total)
  }

  return offsets
}

/** Index of the item covering the given position, found by binary search. */
export function findIndex(offsets: readonly number[], position: number): number {
  let low = 0
  let high = Math.max(offsets.length - 2, 0)

  while (low < high) {
    const middle = Math.ceil((low + high) / 2)
    if ((offsets[middle] ?? 0) <= position) low = middle
    else high = middle - 1
  }

  return low
}

export function findRange(
  offsets: readonly number[],
  scrollTop: number,
  viewport: number,
  overscan: number,
): Range {
  const count = offsets.length - 1

  return {
    start: Math.max(findIndex(offsets, scrollTop) - overscan, 0),
    end: Math.min(findIndex(offsets, scrollTop + viewport) + 1 + overscan, count),
  }
}
