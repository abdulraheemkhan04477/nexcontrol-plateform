import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatUtcTime(date: Date = new Date()): string {
  return date.toISOString().slice(11, 19) + ' UTC'
}

export function formatTimestampMs(date: Date = new Date()): string {
  const iso = date.toISOString()
  return `${iso.slice(11, 19)}.${iso.slice(20, 23)}`
}

export function formatFullUtcDateTime(date: Date = new Date()): string {
  const iso = date.toISOString()
  return `${iso.slice(0, 10)} ${iso.slice(11, 19)}.${iso.slice(20, 23)}`
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportRowsToCsv(filename: string, headers: string[], rows: Array<Array<string | number | boolean>>) {
  const escapeCell = (val: string | number | boolean) => {
    const str = String(val)
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n')
  downloadTextFile(filename, csv, 'text/csv;charset=utf-8;')
}
