import { describe, expect, it } from 'vitest'
import { highlightLines } from '../highlight'
import { detectLanguage } from '../languages'
import { mergeSegments } from '../merge'

const text = (lines: { value: string }[][]): string =>
  lines.map((line) => line.map((token) => token.value).join('')).join('\n')

describe('highlightLines', () => {
  it('preserves the source text, including escaped characters', () => {
    const source = `const html = "<a href='x'>&amp;</a>"\n/* one\ntwo */`

    expect(text(highlightLines(source, 'javascript'))).toBe(source)
  })

  it('keeps the class of a construct that spans several lines', () => {
    const lines = highlightLines('/* one\ntwo */', 'javascript')

    expect(lines[1]?.[0]?.className).toBe('hljs-comment')
  })

  it('leaves plain text untouched', () => {
    expect(highlightLines('a\nb', 'plaintext')).toEqual([
      [{ value: 'a', className: '' }],
      [{ value: 'b', className: '' }],
    ])
  })
})

describe('detectLanguage', () => {
  it('recognises code and falls back to plain text for prose', () => {
    expect(detectLanguage('<?php\nfunction add($a, $b) {\n  echo $a + $b;\n}')).toBe('php')
    expect(detectLanguage('hello there')).toBe('plaintext')
  })
})

describe('mergeSegments', () => {
  const segments = [
    { value: 'const ', changed: false },
    { value: 'ab', changed: true },
  ]

  it('splits tokens at diff boundaries', () => {
    const tokens = [
      { value: 'const', className: 'hljs-keyword' },
      { value: ' ab', className: '' },
    ]

    expect(mergeSegments(segments, tokens)).toEqual([
      { value: 'const', className: 'hljs-keyword', changed: false },
      { value: ' ', className: '', changed: false },
      { value: 'ab', className: '', changed: true },
    ])
  })

  it('falls back to the diff segments without tokens', () => {
    expect(mergeSegments(segments, undefined)).toHaveLength(2)
    expect(mergeSegments(segments, [])).toEqual([])
  })
})
