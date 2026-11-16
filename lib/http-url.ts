export function isAbsoluteHttpUrl(value: string | null | undefined): value is string {
  const url = value ? URL.parse(value) : null
  return url?.protocol === 'http:' || url?.protocol === 'https:'
}
