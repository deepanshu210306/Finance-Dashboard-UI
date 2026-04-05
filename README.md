# LedgerLens — Finance Dashboard UI

A polished, interactive **frontend-only** finance dashboard (mock data, no backend) built for the internship assignment.

## Requirements checklist

| Requirement | Implementation |
|-------------|----------------|
| Summary cards (balance, income, expenses) | Overview grid with distinct card treatments |
| Time-based visualization | SVG **balance trend** sparkline (running total by date) |
| Categorical visualization | **Top spending by category** (animated bars) |
| Transactions: date, amount, category, type | Table + pills + signed amounts |
| Filtering + sort/search | Search, **type + category** filters, sort presets, reset |
| Role-based UI | **Viewer** (read/export) vs **Admin** (add/edit modals) |
| Insights | Highest category, month-over-month expenses, net observation |
| State management | **Zustand** — transactions, filters, role, theme |
| UX | Responsive, empty states, focus styles, modal Escape |
| Optional: dark mode | Dark / light / **system** cycle |
| Optional: persistence | **localStorage** key `ledgerlens:v1` |
| Optional: mock API | **Mock API** button — simulated delay + reload dataset (`src/lib/mockApi.ts`) |
| Optional: export | **CSV** and **JSON** of filtered rows |

## Stack

- React + TypeScript (Vite)
- Plain CSS (DM Sans + JetBrains Mono)
- Zustand

## Setup

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173/`).

```bash
npm run build
```

## Assumptions

- Amounts are stored as **positive** numbers; the table shows expenses as **negative** for readability.
- Balance trend is a **cumulative** balance after sorting by date.
