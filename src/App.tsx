import './App.css'
import { useEffect, useMemo, useState } from 'react'
import { useAppStore } from './store/useAppStore'
import { Sparkline } from './components/Sparkline'
import {
  applyFilters,
  balanceTrend,
  spendingByCategory,
  sumByType,
  totalBalance,
  monthlyTotals,
  topSpendingCategory,
} from './lib/finance'
import { formatMoney, formatMonthLabel, formatShortDate } from './lib/format'
import { Modal } from './components/Modal'
import { TxForm } from './components/TxForm'
import { downloadTextFile, transactionsToCsv } from './lib/csv'
import { fetchMockLedger } from './lib/mockApi'
import { CATEGORIES } from './data/categories'

function App() {
  const role = useAppStore((s) => s.role)
  const setRole = useAppStore((s) => s.setRole)
  const theme = useAppStore((s) => s.theme)
  const setTheme = useAppStore((s) => s.setTheme)
  const transactions = useAppStore((s) => s.transactions)
  const filters = useAppStore((s) => s.filters)
  const setFilters = useAppStore((s) => s.setFilters)
  const resetFilters = useAppStore((s) => s.resetFilters)
  const addTransaction = useAppStore((s) => s.addTransaction)
  const updateTransaction = useAppStore((s) => s.updateTransaction)
  const setTransactions = useAppStore((s) => s.setTransactions)

  const [addOpen, setAddOpen] = useState(false)
  const [editTxId, setEditTxId] = useState<string | null>(null)
  const [mockLoading, setMockLoading] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'system') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', theme)
  }, [theme])

  const totals = sumByType(transactions)
  const balance = totalBalance(transactions)
  const trend = balanceTrend(transactions)
  const trendPoints = trend.slice(-14).map((p) => ({ xLabel: p.date, y: p.balance }))
  const spend = spendingByCategory(transactions).slice(0, 6)
  const maxSpend = Math.max(1, ...spend.map((s) => s.amount))

  const filteredTxs = useMemo(
    () => applyFilters(transactions, filters),
    [transactions, filters],
  )

  const editTx = editTxId ? transactions.find((t) => t.id === editTxId) ?? null : null

  const monthSpanLabel = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    if (sorted.length === 0) return '—'
    const start = sorted[0].date
    const end = sorted[sorted.length - 1].date
    if (start.slice(0, 7) === end.slice(0, 7)) return formatMonthLabel(start)
    return `${formatMonthLabel(start)} → ${formatMonthLabel(end)}`
  }, [transactions])

  const insights = useMemo(() => {
    const top = topSpendingCategory(transactions)
    const monthly = monthlyTotals(transactions)
    const last = monthly[monthly.length - 1] ?? null
    const prev = monthly.length >= 2 ? monthly[monthly.length - 2] : null
    const expenseDelta = last && prev ? last.expense - prev.expense : null
    const netDelta = last && prev ? last.net - prev.net : null

    return {
      top,
      last,
      prev,
      expenseDelta,
      netDelta,
    }
  }, [transactions])

  const themeLabel =
    theme === 'system' ? 'Auto' : theme === 'dark' ? 'Dark' : 'Light'

  const reloadMockApi = async () => {
    setMockLoading(true)
    try {
      const data = await fetchMockLedger()
      setTransactions(data)
    } finally {
      setMockLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brandMark" aria-hidden="true" />
          <div className="brandText">
            <div className="brandTitle">LedgerLens</div>
            <div className="brandSub">Personal finance dashboard</div>
          </div>
        </div>

        <div className="topbarActions">
          <button
            className="button ghost small"
            type="button"
            disabled={mockLoading}
            onClick={reloadMockApi}
            title="Simulated API: reloads mock dataset"
          >
            {mockLoading ? 'Loading…' : 'Mock API'}
          </button>

          <label className="field">
            <span className="fieldLabel">Role</span>
            <select
              className="select"
              value={role}
              onChange={(e) => setRole(e.target.value as 'viewer' | 'admin')}
              aria-label="Role"
            >
              <option value="viewer">Viewer</option>
              <option value="admin">Admin</option>
            </select>
          </label>

          <button
            className="button"
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : theme === 'light' ? 'system' : 'dark')}
            aria-label="Cycle theme: dark, light, or system"
            title="Theme: dark → light → system"
          >
            {themeLabel}
          </button>
        </div>
      </header>

      <main className="layout">
        <section className="panel heroPanel" aria-labelledby="overview-title">
          <div className="sectionHead">
            <div>
              <div className="kicker">Dashboard</div>
              <h1 className="h1" id="overview-title">
                Overview
              </h1>
              <p className="muted">
                Income, expenses, and running balance — with a quick read on where spending clusters.
              </p>
            </div>
          </div>

          <div className="grid3" aria-label="Summary cards">
            <div className="card card--balance">
              <div className="cardTop">
                <div className="cardLabel">Total balance</div>
                <span className={`badge ${balance >= 0 ? 'ok' : 'danger'}`}>
                  {balance >= 0 ? 'On track' : 'Check spend'}
                </span>
              </div>
              <div className="cardValue">{formatMoney(balance)}</div>
              <div className="cardFoot">Net of all income minus expenses in the ledger.</div>
            </div>
            <div className="card card--income">
              <div className="cardLabel">Income</div>
              <div className="cardValue">{formatMoney(totals.income)}</div>
              <div className="cardFoot">All credited amounts in the dataset.</div>
            </div>
            <div className="card card--expense">
              <div className="cardLabel">Expenses</div>
              <div className="cardValue">{formatMoney(totals.expense)}</div>
              <div className="cardFoot">Everything tagged as an outflow.</div>
            </div>
          </div>

          <div className="split" aria-label="Charts">
            <div className="miniPanel">
              <div className="miniTitle">
                <div>
                  <div className="cardLabel">Balance trend</div>
                  <div className="muted">
                    Last {trendPoints.length} points · Latest{' '}
                    {trend.length ? formatShortDate(trend[trend.length - 1].date) : '—'}
                  </div>
                </div>
                <span className="badge">Time</span>
              </div>
              <div className="sparkWrap">
                <Sparkline points={trendPoints} height={72} />
              </div>
            </div>

            <div className="miniPanel">
              <div className="miniTitle">
                <div>
                  <div className="cardLabel">Spending breakdown</div>
                  <div className="muted">Top categories · {monthSpanLabel}</div>
                </div>
                <span className="badge">Category</span>
              </div>

              {spend.length === 0 ? (
                <div className="empty">No expense rows yet — add some to see the bars fill in.</div>
              ) : (
                <div className="bars">
                  {spend.map((s) => (
                    <div key={s.category} className="barRow">
                      <div className="barLabel" title={s.category}>
                        {s.category}
                      </div>
                      <div className="barTrack" aria-hidden="true">
                        <div
                          className="barFill"
                          style={{ ['--w' as never]: `${(s.amount / maxSpend) * 100}%` }}
                        />
                      </div>
                      <div className="barValue">{formatMoney(s.amount)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="panel" aria-labelledby="tx-title">
          <div className="sectionHead">
            <div>
              <div className="kicker">Activity</div>
              <h2 className="h2" id="tx-title">
                Transactions
              </h2>
              <p className="muted">Search, filter by type and category, sort, export — role controls edits.</p>
            </div>
            <span className="badge">{filteredTxs.length} shown</span>
          </div>

          <div className="toolbar">
            <div className="toolbarLeft">
              <label className="field">
                <span className="fieldLabel">Search</span>
                <input
                  className="input"
                  value={filters.query}
                  onChange={(e) => setFilters({ query: e.target.value })}
                  placeholder="Groceries, salary, bills…"
                />
              </label>

              <label className="field">
                <span className="fieldLabel">Type</span>
                <select
                  className="select"
                  value={filters.type}
                  onChange={(e) => setFilters({ type: e.target.value as never })}
                >
                  <option value="all">All</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </label>

              <label className="field">
                <span className="fieldLabel">Category</span>
                <select
                  className="select"
                  value={filters.category}
                  onChange={(e) => setFilters({ category: e.target.value as never })}
                >
                  <option value="all">All categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span className="fieldLabel">Sort</span>
                <select
                  className="select"
                  value={`${filters.sortKey}:${filters.sortDir}`}
                  onChange={(e) => {
                    const [sortKey, sortDir] = e.target.value.split(':')
                    setFilters({ sortKey: sortKey as never, sortDir: sortDir as never })
                  }}
                >
                  <option value="date:desc">Newest</option>
                  <option value="date:asc">Oldest</option>
                  <option value="amount:desc">Amount ↓</option>
                  <option value="amount:asc">Amount ↑</option>
                  <option value="category:asc">Category A→Z</option>
                  <option value="category:desc">Category Z→A</option>
                </select>
              </label>

              <button className="button ghost" type="button" onClick={resetFilters}>
                Reset filters
              </button>
            </div>

            <div className="toolbarRight">
              <button
                className="button"
                type="button"
                onClick={() => downloadTextFile('transactions.csv', transactionsToCsv(filteredTxs), 'text/csv')}
              >
                CSV
              </button>
              <button
                className="button"
                type="button"
                onClick={() =>
                  downloadTextFile('transactions.json', JSON.stringify(filteredTxs, null, 2), 'application/json')
                }
              >
                JSON
              </button>
              <button
                className="button primary"
                type="button"
                disabled={role !== 'admin'}
                onClick={() => setAddOpen(true)}
                title={role !== 'admin' ? 'Switch to Admin to add transactions' : 'Add transaction'}
              >
                Add
              </button>
            </div>
          </div>

          {filteredTxs.length === 0 ? (
            <div className="empty">
              Nothing matches these filters. Try clearing search or resetting filters.
            </div>
          ) : (
            <div className="tableWrap">
              <table className="table" aria-label="Transactions table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th className="right">Amount</th>
                    <th className="right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTxs.map((t) => (
                    <tr key={t.id}>
                      <td>{formatShortDate(t.date)}</td>
                      <td>{t.description}</td>
                      <td>{t.category}</td>
                      <td>
                        <span className={`pill ${t.type}`}>{t.type}</span>
                      </td>
                      <td
                        className={`amount ${t.type === 'income' ? 'amount--income' : 'amount--expense'}`}
                      >
                        {formatMoney(t.type === 'income' ? t.amount : -t.amount)}
                      </td>
                      <td className="right">
                        <button
                          className="button ghost small"
                          type="button"
                          disabled={role !== 'admin'}
                          onClick={() => setEditTxId(t.id)}
                          title={role !== 'admin' ? 'Viewer cannot edit' : 'Edit transaction'}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel" aria-labelledby="insights-title">
          <div className="sectionHead">
            <div>
              <div className="kicker">Signals</div>
              <h2 className="h2" id="insights-title">
                Insights
              </h2>
              <p className="muted">Lightweight takeaways from the current ledger — no backend required.</p>
            </div>
          </div>

          {transactions.length === 0 ? (
            <div className="empty">No rows yet. Use Mock API or switch to Admin and add a transaction.</div>
          ) : (
            <div className="grid3 insightGrid">
              <div className="card">
                <div className="cardLabel">Highest spending</div>
                <div className="cardValue">{insights.top ? insights.top.category : '—'}</div>
                <div className="cardFoot">
                  {insights.top ? `${formatMoney(insights.top.amount)} across expenses` : 'No expense rows yet'}
                </div>
              </div>

              <div className="card">
                <div className="cardLabel">Month vs month</div>
                <div className="cardValue">
                  {insights.last ? formatMonthLabel(insights.last.month + '-01') : '—'}
                </div>
                <div className="cardFoot">
                  {insights.prev ? (
                    <>
                      Expenses{' '}
                      <span
                        className={`badge ${insights.expenseDelta !== null && insights.expenseDelta <= 0 ? 'ok' : 'danger'}`}
                      >
                        {insights.expenseDelta !== null
                          ? `${insights.expenseDelta <= 0 ? '↓ ' : '↑ '}${formatMoney(Math.abs(insights.expenseDelta))}`
                          : '—'}
                      </span>{' '}
                      vs prior month
                    </>
                  ) : (
                    'Add another calendar month to unlock comparison.'
                  )}
                </div>
              </div>

              <div className="card">
                <div className="cardLabel">Observation</div>
                <div className="cardValue">{balance >= 0 ? 'Cashflow positive' : 'Outflow heavy'}</div>
                <div className="cardFoot">
                  {insights.last ? (
                    <>
                      Net {formatMoney(insights.last.net)} this month
                      {insights.netDelta !== null
                        ? ` · ${insights.netDelta >= 0 ? '+' : '−'}${formatMoney(Math.abs(insights.netDelta))} vs prior`
                        : ''}
                    </>
                  ) : (
                    `Overall net: ${formatMoney(balance)}.`
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="appFooter">
        LedgerLens · mock data · persisted locally · assignment demo UI
      </footer>

      <Modal title="Add transaction" open={addOpen} onClose={() => setAddOpen(false)}>
        <TxForm
          submitLabel="Add"
          onSubmit={(draft) => {
            const id =
              typeof crypto !== 'undefined' && 'randomUUID' in crypto
                ? crypto.randomUUID()
                : `tx_${Date.now()}`
            addTransaction({ id, ...draft })
            setAddOpen(false)
          }}
        />
      </Modal>

      <Modal title="Edit transaction" open={!!editTx} onClose={() => setEditTxId(null)}>
        {editTx ? (
          <TxForm
            initial={editTx}
            submitLabel="Save"
            onSubmit={(draft) => {
              updateTransaction(editTx.id, draft)
              setEditTxId(null)
            }}
          />
        ) : null}
      </Modal>
    </div>
  )
}

export default App
