export type Role = 'viewer' | 'admin'

export type TxType = 'income' | 'expense'

export type Category =
  | 'Salary'
  | 'Freelance'
  | 'Groceries'
  | 'Dining'
  | 'Transport'
  | 'Bills'
  | 'Shopping'
  | 'Health'
  | 'Entertainment'
  | 'Savings'
  | 'Other'

export type ThemeMode = 'system' | 'dark' | 'light'

export type Transaction = {
  id: string
  date: string // YYYY-MM-DD
  description: string
  category: Category
  type: TxType
  amount: number // positive number in currency units
}

export type TxSortKey = 'date' | 'amount' | 'category'
export type SortDir = 'asc' | 'desc'

export type TxFilters = {
  query: string
  type: 'all' | TxType
  category: 'all' | Category
  sortKey: TxSortKey
  sortDir: SortDir
}
