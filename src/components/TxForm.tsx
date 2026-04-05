import { useMemo, useState } from 'react'
import type { Category, Transaction, TxType } from '../types'
import { CATEGORIES } from '../data/categories'

type Draft = {
  date: string
  description: string
  category: Category
  type: TxType
  amount: string
}

export function TxForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Transaction
  submitLabel: string
  onSubmit: (draft: Omit<Transaction, 'id'>) => void
}) {
  const defaultDraft: Draft = useMemo(
    () => ({
      date: initial?.date ?? new Date().toISOString().slice(0, 10),
      description: initial?.description ?? '',
      category: initial?.category ?? 'Other',
      type: initial?.type ?? 'expense',
      amount: initial ? String(initial.amount) : '',
    }),
    [initial],
  )

  const [draft, setDraft] = useState<Draft>(defaultDraft)
  const [error, setError] = useState<string>('')

  const submit = () => {
    const amt = Number(draft.amount)
    if (!draft.date) return setError('Please pick a date.')
    if (!draft.description.trim()) return setError('Please enter a description.')
    if (!Number.isFinite(amt) || amt <= 0) return setError('Amount must be a positive number.')
    setError('')
    onSubmit({
      date: draft.date,
      description: draft.description.trim(),
      category: draft.category,
      type: draft.type,
      amount: amt,
    })
  }

  return (
    <div>
      <div className="formGrid">
        <label className="field">
          <span className="fieldLabel">Date</span>
          <input
            className="input"
            type="date"
            value={draft.date}
            onChange={(e) => setDraft((s) => ({ ...s, date: e.target.value }))}
          />
        </label>

        <label className="field">
          <span className="fieldLabel">Type</span>
          <select
            className="select"
            value={draft.type}
            onChange={(e) => setDraft((s) => ({ ...s, type: e.target.value as TxType }))}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </label>

        <label className="field formSpan2">
          <span className="fieldLabel">Description</span>
          <input
            className="input"
            value={draft.description}
            onChange={(e) => setDraft((s) => ({ ...s, description: e.target.value }))}
            placeholder="e.g., Grocery run, Salary, Uber..."
          />
        </label>

        <label className="field">
          <span className="fieldLabel">Category</span>
          <select
            className="select"
            value={draft.category}
            onChange={(e) => setDraft((s) => ({ ...s, category: e.target.value as Category }))}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="fieldLabel">Amount</span>
          <input
            className="input"
            inputMode="decimal"
            value={draft.amount}
            onChange={(e) => setDraft((s) => ({ ...s, amount: e.target.value }))}
            placeholder="e.g., 49.99"
          />
        </label>
      </div>

      {error ? <div className="formError">{error}</div> : null}

      <div className="formActions">
        <button className="button primary" type="button" onClick={submit}>
          {submitLabel}
        </button>
      </div>
    </div>
  )
}

