import { diffSequences } from './myers'
import { normalize } from './normalize'
import { tokenize } from './tokenize'
import type { DiffOptions, Segment } from './types'

export interface InlineDiff {
  left: Segment[]
  right: Segment[]
}

/** Below this share of common text, highlighting fragments is noisier than the whole line. */
const MIN_SIMILARITY = 0.3
const MAX_TOKENS = 5000

export function diffInline(before: string, after: string, options: DiffOptions): InlineDiff {
  const oldTokens = tokenize(before, options.precision)
  const newTokens = tokenize(after, options.precision)

  if (oldTokens.length + newTokens.length > MAX_TOKENS) return wholeLine(before, after)

  const toKey = (token: string): string => normalize(token, options)
  const operations = diffSequences(oldTokens.map(toKey), newTokens.map(toKey))

  const left: Segment[] = []
  const right: Segment[] = []
  let common = 0

  for (const { type, oldIndex, newIndex } of operations) {
    const oldToken = oldTokens[oldIndex]
    const newToken = newTokens[newIndex]
    const isChange = type !== 'equal'

    if (oldToken !== undefined) append(left, oldToken, isChange && isVisible(oldToken, options))
    if (newToken !== undefined) append(right, newToken, isChange && isVisible(newToken, options))
    if (!isChange) common += oldToken?.trim().length ?? 0
  }

  const longest = Math.max(before.trim().length, after.trim().length)

  return longest > 0 && common / longest < MIN_SIMILARITY
    ? wholeLine(before, after)
    : { left, right }
}

function isVisible(token: string, options: DiffOptions): boolean {
  return !options.ignoreWhitespace || token.trim() !== ''
}

function append(segments: Segment[], value: string, changed: boolean): void {
  const last = segments.at(-1)

  if (last?.changed === changed) last.value += value
  else segments.push({ value, changed })
}

function wholeLine(before: string, after: string): InlineDiff {
  return {
    left: [{ value: before, changed: true }],
    right: [{ value: after, changed: true }],
  }
}
