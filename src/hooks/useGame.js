import { useReducer, useCallback } from 'react'
import { makeItems } from '../lib/layout'

const mult = (c) => Math.min(5, 1 + Math.floor(c / 3))

const init = {
  status: 'idle', // idle | running | done
  N: 0, cur: 1, items: [], splits: [],
  score: 0, combo: 0, misses: 0,
  startedAt: 0, lastAt: 0, totalMs: 0,
}

function reducer(s, a) {
  switch (a.type) {
    case 'start':
      return { ...init, status: 'running', N: a.n, items: a.items, startedAt: a.now, lastAt: a.now }
    case 'reset':
      return init
    case 'hit': {
      if (s.status !== 'running') return s
      if (a.num > s.cur) // wrong number
        return { ...s, misses: s.misses + 1, combo: 0, score: Math.max(0, s.score - 50) }
      if (a.num < s.cur) return s // already found
      const delta = a.now - s.lastAt, at = a.now - s.startedAt
      const combo = s.combo + 1
      const score = s.score + Math.round((100 + Math.max(0, 100 - (delta / 1000) * 40)) * mult(combo))
      const splits = [...s.splits, { n: a.num, at, delta }]
      const done = a.num === s.N
      return {
        ...s, cur: s.cur + 1, combo, score, splits, lastAt: a.now,
        status: done ? 'done' : 'running', totalMs: done ? at : 0
      }
    }
    default:
      return s
  }
}

export function useGame() {
  const [s, dispatch] = useReducer(reducer, init)
  const start = useCallback((n, w, h) =>
    dispatch({ type: 'start', n, items: makeItems(n, w, h), now: performance.now() }), [])
  const reset = useCallback(() => dispatch({ type: 'reset' }), [])
  const hit = useCallback((num) => dispatch({ type: 'hit', num, now: performance.now() }), [])
  return { s, start, reset, hit, mult: mult(s.combo) }
}
