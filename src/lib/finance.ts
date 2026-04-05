import type { Category, Transaction, TxFilters } from '../types'

export function normalizeQuery(q: string) {
  return q.trim().toLowerCase()
}

export function matchesQuery(tx: Transaction, q: string) {
  if (!q) return true
  const hay = `${tx.description} ${tx.category} ${tx.type} ${tx.amount} ${tx.date}`.toLowerCase()
  return hay.includes(q)
}

export function applyFilters(transactions: Transaction[], filters: TxFilters) {
  const q = normalizeQuery(filters.query)
  const filtered = transactions.filter((t) => {
    if (filters.type !== 'all' && t.type !== filters.type) return false
    if (filters.category !== 'all' && t.category !== filters.category) return false
    if (!matchesQuery(t, q)) return false
    return true
  })

  const dir = filters.sortDir === 'asc' ? 1 : -1
  filtered.sort((a, b) => {
    if (filters.sortKey === 'date') return a.date < b.date ? -1 * dir : a.date > b.date ? 1 * dir : 0
    if (filters.sortKey === 'amount') return (a.amount - b.amount) * dir
    return a.category < b.category ? -1 * dir : a.category > b.category ? 1 * dir : 0
  })

  return filtered
}

export function sumByType(transactions: Transaction[]) {
  let income = 0
  let expense = 0
  for (const t of transactions) {
    if (t.type === 'income') income += t.amount
    else expense += t.amount
  }
  return { income, expense }
}

export function totalBalance(transactions: Transaction[]) {
  const { income, expense } = sumByType(transactions)
  return income - expense
}

export type TrendPoint = { date: string; balance: number }

export function balanceTrend(transactions: Transaction[]) {
  const sorted = [...transactions].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
  const points: TrendPoint[] = []
  let bal = 0
  for (const t of sorted) {
    bal += t.type === 'income' ? t.amount : -t.amount
    points.push({ date: t.date, balance: bal })
  }
  return points
}

export type CategorySpend = { category: Category; amount: number }

export function spendingByCategory(transactions: Transaction[]) {
  const map = new Map<Category, number>()
  for (const t of transactions) {
    if (t.type !== 'expense') continue
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount)
  }
  const rows: CategorySpend[] = [...map.entries()].map(([category, amount]) => ({ category, amount }))
  rows.sort((a, b) => b.amount - a.amount)
  return rows
}

export function monthKey(isoDate: string) {
  return isoDate.slice(0, 7) // YYYY-MM
}

export function monthlyTotals(transactions: Transaction[]) {
  const map = new Map<string, { income: number; expense: number }>()
  for (const t of transactions) {
    const k = monthKey(t.date)
    const cur = map.get(k) ?? { income: 0, expense: 0 }
    if (t.type === 'income') cur.income += t.amount
    else cur.expense += t.amount
    map.set(k, cur)
  }
  const rows = [...map.entries()]
    .map(([k, v]) => ({ month: k, ...v, net: v.income - v.expense }))
    .sort((a, b) => (a.month < b.month ? -1 : a.month > b.month ? 1 : 0))
  return rows
}

export function topSpendingCategory(transactions: Transaction[]) {
  const rows = spendingByCategory(transactions)
  return rows[0] ?? null
}

