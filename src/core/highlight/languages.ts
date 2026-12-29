import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import css from 'highlight.js/lib/languages/css'
import go from 'highlight.js/lib/languages/go'
import java from 'highlight.js/lib/languages/java'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import markdown from 'highlight.js/lib/languages/markdown'
import php from 'highlight.js/lib/languages/php'
import python from 'highlight.js/lib/languages/python'
import rust from 'highlight.js/lib/languages/rust'
import sql from 'highlight.js/lib/languages/sql'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import yaml from 'highlight.js/lib/languages/yaml'

const GRAMMARS = {
  bash,
  css,
  go,
  java,
  javascript,
  json,
  markdown,
  php,
  python,
  rust,
  sql,
  typescript,
  xml,
  yaml,
}

for (const [name, grammar] of Object.entries(GRAMMARS)) {
  hljs.registerLanguage(name, grammar)
}

export type Language = keyof typeof GRAMMARS | 'plaintext'
export type LanguageChoice = Language | 'auto'

export const LANGUAGE_LABELS: Record<LanguageChoice, string> = {
  auto: 'Auto detect',
  plaintext: 'Plain text',
  bash: 'Bash',
  css: 'CSS',
  go: 'Go',
  java: 'Java',
  javascript: 'JavaScript',
  json: 'JSON',
  markdown: 'Markdown',
  php: 'PHP',
  python: 'Python',
  rust: 'Rust',
  sql: 'SQL',
  typescript: 'TypeScript',
  xml: 'HTML / XML',
  yaml: 'YAML',
}

const SAMPLE_LENGTH = 4000
/** Scores below this are usually ordinary prose that happens to contain keywords. */
const MIN_RELEVANCE = 5

export function detectLanguage(text: string): Language {
  const sample = text.slice(0, SAMPLE_LENGTH)
  const { language, relevance } = hljs.highlightAuto(sample, Object.keys(GRAMMARS))

  return relevance >= MIN_RELEVANCE && language ? (language as Language) : 'plaintext'
}

export { hljs }
