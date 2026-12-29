import { hljs } from './languages'
import type { Language } from './languages'

export interface Token {
  value: string
  className: string
}

const MAX_HIGHLIGHT_LENGTH = 200_000
const MARKUP = /<span class="([^"]*)">|<\/span>|([^<]+)/g
const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#x27;': "'",
}

/** Highlights a whole document, so multi-line constructs stay correct, then splits it by line. */
export function highlightLines(text: string, language: Language): Token[][] {
  if (language === 'plaintext' || text.length > MAX_HIGHLIGHT_LENGTH) {
    return text.split('\n').map((value) => [{ value, className: '' }])
  }

  return parseMarkup(hljs.highlight(text, { language, ignoreIllegals: true }).value)
}

/** Converts highlight.js output into plain data, so it is never injected with v-html. */
function parseMarkup(html: string): Token[][] {
  let line: Token[] = []
  const lines: Token[][] = [line]
  const classes: string[] = []

  for (const [match, className, content] of html.matchAll(MARKUP)) {
    if (className !== undefined) classes.push(className)
    else if (match === '</span>') classes.pop()
    else if (content !== undefined) {
      const decoded = content.replace(
        /&(amp|lt|gt|quot|#x27);/g,
        (entity) => ENTITIES[entity] ?? entity,
      )

      decoded.split('\n').forEach((value, index) => {
        if (index > 0) {
          line = []
          lines.push(line)
        }
        if (value !== '') line.push({ value, className: classes.at(-1) ?? '' })
      })
    }
  }

  return lines
}
