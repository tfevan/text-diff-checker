import type { Precision } from './types'

// \p{M} keeps combining marks (e.g. Bangla vowel signs) attached to their word.
const WORD_PATTERN = /\s+|[\p{L}\p{M}\p{N}_]+|[^\s\p{L}\p{M}\p{N}_]/gu

const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export function splitLines(text: string): string[] {
  if (text === '') return []

  return text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n')
}

export function tokenize(line: string, precision: Precision): string[] {
  if (precision === 'word') return line.match(WORD_PATTERN) ?? []

  return Array.from(graphemeSegmenter.segment(line), ({ segment }) => segment)
}
