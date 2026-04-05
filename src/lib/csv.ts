import type { Transaction } from '../types'

function escapeCell(v: string) {
  if (/[",\n]/.test(v)) return `"${v.replaceAll('"', '""')}"`
  return v
}

export function transactionsToCsv(transactions: Transaction[]) {
  const header = ['id', 'date', 'description', 'category', 'type', 'amount']
  const rows = transactions.map((t) => [
    t.id,
    t.date,
    t.description,
    t.category,
    t.type,
    String(t.amount),
  ])

  return [header, ...rows].map((r) => r.map((c) => escapeCell(c)).join(',')).join('\n')
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

