// Number (x) vs time taken (y). Best green, worst red, median yellow.
export default function LineChart({ d, nums, best, worst, mid }) {
  const W = 500, H = 200, L = 40, R = 12, T = 12, B = 28, n = d.length
  const mx = (Math.max(...d) * 1.1) / 1000
  const X = (i) => (n === 1 ? L : L + ((W - L - R) * i) / (n - 1))
  const Y = (v) => T + (H - T - B) * (1 - v / 1000 / mx)
  const step = Math.ceil(n / 10)
  const color = (i) => (i === best ? 'var(--ok)' : i === worst ? 'var(--bad)' : i === mid ? 'var(--mid)' : 'var(--accent)')
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Time taken for each number">
      {[0, 1, 2, 3].map((k) => {
        const y = T + ((H - T - B) * (3 - k)) / 3
        return (
          <g key={k}>
            <line x1={L} x2={W - R} y1={y} y2={y} stroke="var(--line)" />
            <text x={L - 6} y={y + 4} textAnchor="end" fontSize="11" fill="var(--mute)">{((mx * k) / 3).toFixed(1)}s</text>
          </g>
        )
      })}
      {d.map((_, i) => (i % step === 0 || i === n - 1) && (
        <text key={i} x={X(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--mute)">{nums[i]}</text>
      ))}
      <polyline fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round"
        points={d.map((v, i) => `${X(i)},${Y(v)}`).join(' ')} />
      {d.map((v, i) => (
        <circle key={i} cx={X(i)} cy={Y(v)} r={[best, worst, mid].includes(i) ? 6 : 3} fill={color(i)}>
          <title>#{nums[i]}: {(v / 1000).toFixed(2)}s</title>
        </circle>
      ))}
    </svg>
  )
}
