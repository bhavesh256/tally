export const SIZE = 46

// Pick well-spaced random points (best-candidate sampling).
export function place(n, w, h) {
  const W = w - SIZE - 8, H = h - SIZE - 8, pts = []
  const minD = Math.max(SIZE + 6, (Math.min(W, H) / Math.sqrt(n)) * 0.75)
  for (let i = 0; i < n; i++) {
    let best = null, bestD = -1
    for (let k = 0; k < 40; k++) {
      const p = { x: 4 + Math.random() * W, y: 4 + Math.random() * H }
      let md = Infinity
      for (const q of pts) md = Math.min(md, Math.hypot(p.x - q.x, p.y - q.y))
      if (md > bestD) { bestD = md; best = p }
      if (md >= minD) break
    }
    pts.push(best)
  }
  return pts
}

// Numbers 1..N in random order, each with a position and a drift velocity.
export function makeItems(n, w, h) {
  const pts = place(n, w, h)
  const order = Array.from({ length: n }, (_, i) => i + 1).sort(() => Math.random() - 0.5)
  return order.map((num, i) => {
    const a = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 60
    return { n: num, x: pts[i].x, y: pts[i].y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp }
  })
}
