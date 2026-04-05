import { create } from 'zustand'
import type { Role, ThemeMode, Transaction, TxFilters } from '../types'
import { mockTransactions } from '../data/mockTransactions'
import { loadJson, saveJson } from './storage'

type AppState = {
  role: Role
  theme: ThemeMode
  transactions: Transaction[]
  filters: TxFilters

  setRole: (role: Role) => void
  setTheme: (theme: ThemeMode) => void
  setFilters: (next: Partial<TxFilters>) => void
  resetFilters: () => void

  addTransaction: (tx: Transaction) => void
  updateTransaction: (id: string, patch: Partial<Omit<Transaction, 'id'>>) => void
  setTransactions: (transactions: Transaction[]) => void
}

const STORAGE_KEY = 'ledgerlens:v1'

type Persisted = Pick<AppState, 'role' | 'theme' | 'transactions' | 'filters'>

const defaultFilters: TxFilters = {
  query: '',
  type: 'all',
  category: 'all',
  sortKey: 'date',
  sortDir: 'desc',
}

const persisted = typeof window !== 'undefined' ? loadJson<Persisted>(STORAGE_KEY) : null

export const useAppStore = create<AppState>((set, get) => ({
  role: persisted?.role ?? 'viewer',
  theme: persisted?.theme ?? 'system',
  transactions: persisted?.transactions ?? mockTransactions,
  filters: persisted?.filters ?? defaultFilters,

  setRole: (role) => {
    set({ role })
    saveJson(STORAGE_KEY, pickPersisted(get()))
  },
  setTheme: (theme) => {
    set({ theme })
    saveJson(STORAGE_KEY, pickPersisted(get()))
  },
  setFilters: (next) => {
    set((s) => ({ filters: { ...s.filters, ...next } }))
    saveJson(STORAGE_KEY, pickPersisted(get()))
  },
  resetFilters: () => {
    set({ filters: defaultFilters })
    saveJson(STORAGE_KEY, pickPersisted(get()))
  },

  addTransaction: (tx) => {
    set((s) => ({ transactions: [tx, ...s.transactions] }))
    saveJson(STORAGE_KEY, pickPersisted(get()))
  },
  updateTransaction: (id, patch) => {
    set((s) => ({
      transactions: s.transactions.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }))
    saveJson(STORAGE_KEY, pickPersisted(get()))
  },
  setTransactions: (transactions) => {
    set({ transactions })
    saveJson(STORAGE_KEY, pickPersisted(get()))
  },
}))

function pickPersisted(s: AppState): Persisted {
  return { role: s.role, theme: s.theme, transactions: s.transactions, filters: s.filters }
}

