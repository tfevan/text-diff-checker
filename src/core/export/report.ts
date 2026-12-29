import type { DiffLine, DiffResult, DiffRow } from '../diff'

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
}

const STYLES = `body{font-family:system-ui,sans-serif;margin:2rem}
table{width:100%;border-collapse:collapse;table-layout:fixed;font:13px/1.6 monospace}
td{vertical-align:top;white-space:pre-wrap;overflow-wrap:anywhere;padding:0 .5rem}
.n{width:3rem;text-align:right;color:#64748b}
.delete{background:#ffe4e6}.insert{background:#d1fae5}
del{background:#fda4af;text-decoration:none}ins{background:#6ee7b7;text-decoration:none}`

function escapeHtml(value: string): string {
  return value.replace(/[&<>"]/g, (character) => ESCAPES[character] ?? character)
}

function cells(line: DiffLine | null, row: DiffRow, side: 'delete' | 'insert'): string {
  if (!line) return '<td class="n"></td><td></td>'

  const tag = side === 'delete' ? 'del' : 'ins'
  const content = line.segments
    .map(({ value, changed }) =>
      changed ? `<${tag}>${escapeHtml(value)}</${tag}>` : escapeHtml(value),
    )
    .join('')
  const changedClass = row.type === 'equal' || row.type === 'ignored' ? '' : ` class="${side}"`

  return `<td class="n">${String(line.number)}</td><td${changedClass}>${content}</td>`
}

/** A self-contained side by side report with no scripts or external assets. */
export function createHtmlReport({ rows, stats }: DiffResult): string {
  const body = rows
    .map((row) => `<tr>${cells(row.left, row, 'delete')}${cells(row.right, row, 'insert')}</tr>`)
    .join('\n')

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Diff report</title>
<style>${STYLES}</style>
</head>
<body>
<h1>Diff report</h1>
<p>Added ${String(stats.added)} · Removed ${String(stats.removed)} · Modified ${String(stats.modified)} · Similarity ${String(stats.similarity)}%</p>
<table>
<colgroup><col class="n"><col><col class="n"><col></colgroup>
${body}
</table>
</body>
</html>
`
}
