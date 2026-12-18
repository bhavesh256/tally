// Grading: fair across game sizes.
// 1. Graded time = total time + 2s per miss, divided by N  (average seconds per number).
// 2. Expected time per number grows slowly with N (more numbers = longer scans):  base = 0.5 + 0.22 * ln(N)
// 3. Moving mode is harder, so every limit is stretched by 1 + 0.3 * speed.
// 4. Tier limits are multiples of that expectation: S 0.7x, A 1.0x, B 1.4x, C 1.9x, D slower.
export const MISS_PENALTY = 2000

const TIERS = [
  { k: 'S', m: 0.7, color: 'var(--mid)' },
  { k: 'A', m: 1.0, color: 'var(--ok)' },
  { k: 'B', m: 1.4, color: 'var(--accent)' },
  { k: 'C', m: 1.9, color: 'var(--orange)' },
  { k: 'D', m: Infinity, color: 'var(--bad)' },
]
export const GRADE_COLOR = Object.fromEntries(TIERS.map((t) => [t.k, t.color]))

export const baseSeconds = (N) => 0.5 + 0.22 * Math.log(N)
export const leniency = (moving, speed) => (moving ? 1 + 0.3 * speed : 1)

export function tiersFor(N, moving, speed) {
  const base = baseSeconds(N) * leniency(moving, speed)
  return TIERS.map((t) => ({ ...t, max: t.m * base }))
}

export function gradeFor(totalMs, misses, N, moving, speed) {
  const eff = (totalMs + misses * MISS_PENALTY) / N / 1000
  const tiers = tiersFor(N, moving, speed)
  return { grade: tiers.find((t) => eff <= t.max), eff, tiers }
}

export const MSGS = {
  S: 'Lightning fast. Elite focus!',
  A: 'Sharp eyes. Really well played.',
  B: "Nice run. You're getting quicker.",
  C: 'Solid. A steadier scan will speed you up.',
  D: 'Good start. Every round gets easier.',
}
