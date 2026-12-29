export const SAMPLE_ORIGINAL = `interface User {
  id: number
  name: string
}

export function greet(user: User): string {
  return 'Hello ' + user.name
}

export function isAdmin(user: User): boolean {
  return user.id === 1
}
`

export const SAMPLE_MODIFIED = `interface User {
  id: string
  name: string
  email?: string
}

export function greet(user: User): string {
  return \`Hello, \${user.name}!\`
}

export function isAdmin(user: User): boolean {
  return user.id === '1'
}
`
