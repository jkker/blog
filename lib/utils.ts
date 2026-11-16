import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const dateTimeFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC' })
export function formatShortDate(value: string | number | Date) {
  return dateTimeFormat.format(new Date(value))
}

export function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

export function resolveInternalHref(value: string | null | undefined) {
  if (!value) return '/'
  if (value.startsWith('//')) return '/'
  return value.startsWith('/') ? value : `/${value}`
}

export function trimSlashes(value: string) {
  return value.replace(/^\/+/, '').replace(/\/+$/, '')
}
