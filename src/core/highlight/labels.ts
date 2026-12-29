export const LANGUAGE_LABELS = {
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
} as const

export type LanguageChoice = keyof typeof LANGUAGE_LABELS
export type Language = Exclude<LanguageChoice, 'auto'>
