import { compareTexts } from './diff'
import type { DiffOptions, DiffResult } from './diff'
import { splitLines } from './diff/tokenize'
import { highlightLines } from './highlight/highlight'
import type { Token } from './highlight/highlight'
import type { Language, LanguageChoice } from './highlight/labels'
import { detectLanguage } from './highlight/languages'

export interface ComparisonInput {
  original: string
  modified: string
  options: DiffOptions
  language: LanguageChoice
}

export interface Comparison {
  result: DiffResult
  left: Token[][]
  right: Token[][]
  language: Language
}

export function buildComparison(input: ComparisonInput): Comparison {
  const { original, modified, options } = input
  const language = input.language === 'auto' ? detectLanguage(modified || original) : input.language
  const highlight = (text: string): Token[][] =>
    highlightLines(splitLines(text).join('\n'), language)

  return {
    result: compareTexts(original, modified, options),
    left: highlight(original),
    right: highlight(modified),
    language,
  }
}
