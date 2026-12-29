/// <reference types="node" />
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { compareTexts } from '../../diff'
import { createPatch } from '../patch'
import { createHtmlReport } from '../report'

/** Applies the patch with git itself, the strictest judge of the format. */
function applyWithGit(original: string, patch: string): string {
  const directory = mkdtempSync(join(tmpdir(), 'patch-'))

  try {
    writeFileSync(join(directory, 'text.txt'), original)
    writeFileSync(join(directory, 'changes.patch'), patch)
    execFileSync('git', ['-c', 'core.autocrlf=false', 'apply', 'changes.patch'], { cwd: directory })

    return readFileSync(join(directory, 'text.txt'), 'utf8')
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}

const lines = Array.from({ length: 30 }, (_, i) => `line ${String(i)}`).join('\n')

describe('createPatch', () => {
  it('returns nothing for identical texts', () => {
    expect(createPatch('a\n', 'a\n')).toBe('')
  })

  it.each([
    ['separate hunks', `${lines}\n`, `${lines.replace('line 2', 'x').replace('line 25', 'y')}\n`],
    ['appended lines', 'a\n', 'a\nb\n'],
    ['removed first line', 'a\nb\nc\n', 'b\nc\n'],
    ['missing final newline', 'a\nb', 'a\nc'],
    ['added final newline', 'a', 'a\n'],
  ])('produces a patch git can apply: %s', (_name, before, after) => {
    expect(applyWithGit(before, createPatch(before, after))).toBe(after)
  })
})

describe('createHtmlReport', () => {
  it('escapes user content and marks changes', () => {
    const report = createHtmlReport(compareTexts('<b> one', '<b> two\n<script>'))

    expect(report).toContain('&lt;b&gt; <del>one</del>')
    expect(report).toContain('&lt;script&gt;')
    expect(report).not.toContain('<script>')
  })
})
