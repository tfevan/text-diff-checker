import { describe, expect, it } from 'vitest'
import { MAX_FILE_SIZE, readTextFile } from '../file'

describe('readTextFile', () => {
  it('reads a text file', async () => {
    await expect(readTextFile(new File(['hello'], 'a.txt'))).resolves.toBe('hello')
  })

  it('rejects binary and oversized files', async () => {
    await expect(readTextFile(new File(['a\0b'], 'a.bin'))).rejects.toThrow('Binary')
    await expect(
      readTextFile(new File(['x'.repeat(MAX_FILE_SIZE + 1)], 'big.txt')),
    ).rejects.toThrow('2 MB')
  })
})
