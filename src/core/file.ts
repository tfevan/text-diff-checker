export const MAX_FILE_SIZE = 2 * 1024 * 1024

export async function readTextFile(file: File): Promise<string> {
  if (file.size > MAX_FILE_SIZE) throw new Error('File is larger than 2 MB.')

  const text = await file.text()
  if (text.includes('\0')) throw new Error('Binary files cannot be compared.')

  return text
}
