export type OperationType = 'equal' | 'insert' | 'delete'

export interface DiffOperation {
  type: OperationType
  /** Index in the original sequence, or -1 for insertions. */
  oldIndex: number
  /** Index in the modified sequence, or -1 for deletions. */
  newIndex: number
}

export type Precision = 'word' | 'char'

export interface DiffOptions {
  ignoreWhitespace: boolean
  ignoreCase: boolean
  ignoreBlankLines: boolean
  precision: Precision
}

export interface Segment {
  value: string
  changed: boolean
}

export interface DiffLine {
  number: number
  segments: Segment[]
}

export type RowType = 'equal' | 'insert' | 'delete' | 'modify' | 'ignored'

export interface DiffRow {
  type: RowType
  left: DiffLine | null
  right: DiffLine | null
}

export interface DiffStats {
  added: number
  removed: number
  modified: number
  unchanged: number
  /** Percentage of matching lines, from 0 to 100. */
  similarity: number
}

export interface DiffResult {
  rows: DiffRow[]
  stats: DiffStats
}
