export const fmt = (ms) => (ms / 1000).toFixed(2) + 's'

// Best / median / worst of the per-number deltas.
export function summarize(splits, total) {
  const d = splits.map((s) => s.delta)
  const sorted = [...d].sort((a, b) => a - b)
  const h = sorted.length >> 1
  const median = sorted.length % 2 ? sorted[h] : (sorted[h - 1] + sorted[h]) / 2
  const best = d.indexOf(sorted[0])
  const worst = d.indexOf(sorted[sorted.length - 1])
  let mid = best, md = Infinity
  d.forEach((v, i) => {
    const x = Math.abs(v - median)
    if (x < md && i !== best && i !== worst) { md = x; mid = i }
  })
  return { d, median, best, worst, mid, avg: total / d.length, max: sorted[sorted.length - 1] }
}
