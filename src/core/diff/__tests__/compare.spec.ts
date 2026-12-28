import { describe, expect, it } from 'vitest'
import { compareTexts, DEFAULT_OPTIONS } from '..'
import { diffInline } from '../inline'
import { splitLines, tokenize } from '../tokenize'
import type { DiffOptions, Segment } from '..'

const withOptions = (overrides: Partial<DiffOptions>): DiffOptions => ({
  ...DEFAULT_OPTIONS,
  ...overrides,
})

const changedText = (segments: Segment[]): string[] =>
  segments.filter((segment) => segment.changed).map((segment) => segment.value)

describe('compareTexts', () => {
  it('reports identical texts as 100% similar', () => {
    const { stats } = compareTexts('a\nb', 'a\nb')

    expect(stats).toEqual({ added: 0, removed: 0, modified: 0, unchanged: 2, similarity: 100 })
    expect(compareTexts('', '').stats.similarity).toBe(100)
  })

  it('classifies added, removed and modified lines', () => {
    expect(compareTexts('a', 'a\nb').stats.added).toBe(1)
    expect(compareTexts('a\nb', 'a').stats.removed).toBe(1)
    expect(compareTexts('const a = 1', 'const a = 2').stats.modified).toBe(1)
  })

  it('honours the ignore case and ignore whitespace options', () => {
    const options = withOptions({ ignoreCase: true, ignoreWhitespace: true })

    expect(compareTexts('  Hello   World ', 'hello world', options).stats.unchanged).toBe(1)
  })

  it('keeps ignored blank lines visible without counting them', () => {
    const { rows, stats } = compareTexts(
      'a\n\nb\n',
      'a\nb\n\n',
      withOptions({ ignoreBlankLines: true }),
    )

    expect(rows.map((row) => row.type)).toEqual(['equal', 'ignored', 'equal', 'ignored'])
    expect(stats.similarity).toBe(100)
  })
})

describe('diffInline', () => {
  it('highlights only the changed word', () => {
    const { left, right } = diffInline('const a = 1', 'const a = 2', DEFAULT_OPTIONS)

    expect(changedText(left)).toEqual(['1'])
    expect(changedText(right)).toEqual(['2'])
  })

  it('highlights single characters in char mode', () => {
    const { right } = diffInline('color', 'colour', withOptions({ precision: 'char' }))

    expect(changedText(right)).toEqual(['u'])
  })

  it('highlights the whole line when the two lines are unrelated', () => {
    const { left } = diffInline('alpha beta', 'gamma delta', DEFAULT_OPTIONS)

    expect(left).toEqual([{ value: 'alpha beta', changed: true }])
  })

  it('does not highlight whitespace when it is ignored', () => {
    const options = withOptions({ ignoreWhitespace: true })
    const { right } = diffInline('return a', '    return b', options)

    expect(changedText(right)).toEqual(['b'])
  })

  it('skips fragment highlighting for extremely long lines', () => {
    const long = 'a '.repeat(3000)

    expect(diffInline(long, `${long}b`, DEFAULT_OPTIONS).left).toHaveLength(1)
  })
})

describe('tokenize', () => {
  it('keeps Bangla words and graphemes intact', () => {
    expect(tokenize('আমি বাংলা', 'word')).toEqual(['আমি', ' ', 'বাংলা'])
    expect(tokenize('মি', 'char')).toEqual(['মি'])
  })

  it('normalises line endings', () => {
    expect(splitLines('a\r\nb\rc\n')).toEqual(['a', 'b', 'c'])
    expect(splitLines('')).toEqual([])
  })
})
