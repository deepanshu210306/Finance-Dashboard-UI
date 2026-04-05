export function formatMoney(amount: number, currency = 'USD') {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatShortDate(isoDate: string) {
  const d = new Date(isoDate + 'T00:00:00')
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: '2-digit' }).format(d)
}

export function formatMonthLabel(isoDate: string) {
  const d = new Date(isoDate + 'T00:00:00')
  return new Intl.DateTimeFormat(undefined, { month: 'short', year: '2-digit' }).format(d)
}

