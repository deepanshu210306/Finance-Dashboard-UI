type Point = { xLabel: string; y: number }

export function Sparkline({
  points,
  height = 56,
}: {
  points: Point[]
  height?: number
}) {
  const width = 220
  const pad = 6
  if (points.length < 2) {
    return <div style={{ height }} className="sparkEmpty" />
  }

  const ys = points.map((p) => p.y)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const range = Math.max(1e-6, maxY - minY)

  const xAt = (i: number) => pad + (i * (width - pad * 2)) / (points.length - 1)
  const yAt = (y: number) => pad + (1 - (y - minY) / range) * (height - pad * 2)

  const d = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(2)} ${yAt(p.y).toFixed(2)}`)
    .join(' ')

  const last = points[points.length - 1]
  const lastX = xAt(points.length - 1)
  const lastY = yAt(last.y)

  return (
    <svg
      className="spark"
      width="100%"
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Balance trend"
    >
      <defs>
        <linearGradient id="sparkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#34d399" />
        </linearGradient>
      </defs>
      <path className="sparkLine" d={d} fill="none" />
      <circle className="sparkDot" cx={lastX} cy={lastY} r="3.5" />
    </svg>
  )
}

