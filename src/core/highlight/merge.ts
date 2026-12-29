import type { Segment } from '../diff'
import type { Token } from './highlight'

export interface Piece extends Token {
  changed: boolean
}

/** Splits syntax tokens at diff boundaries. Both lists must spell out the same line. */
export function mergeSegments(segments: Segment[], tokens: Token[] | undefined): Piece[] {
  if (!tokens) return segments.map((segment) => ({ ...segment, className: '' }))

  const pieces: Piece[] = []
  let index = 0
  let offset = 0

  for (const { value, changed } of segments) {
    let remaining = value.length

    while (remaining > 0) {
      const token = tokens[index]
      if (!token) break

      const part = token.value.slice(offset, offset + remaining)
      pieces.push({ value: part, className: token.className, changed })
      remaining -= part.length
      offset += part.length

      if (offset >= token.value.length) {
        index++
        offset = 0
      }
    }
  }

  return pieces
}
