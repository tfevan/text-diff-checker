import type { DiffOptions } from './types'

/** Builds the key used for equality checks; the displayed text is never altered. */
export function normalize(value: string, options: DiffOptions): string {
  let key = value

  if (options.ignoreWhitespace) key = key.replace(/\s+/g, ' ').trim()
  if (options.ignoreCase) key = key.toLowerCase()

  return key
}
