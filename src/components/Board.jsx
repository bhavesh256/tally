import { useEffect, useRef } from 'react'
import { SIZE } from '../lib/layout'

export default function Board({ boardRef, items, cur, desc, status, settings, onHit, children }) {
  const els = useRef({})
  const speed = useRef(1)
  speed.current = settings.speed

  // Drift animation: mutate positions directly, no React re-render per frame.
  useEffect(() => {
    if (status !== 'running' || !settings.moving) return
    let raf, prev = performance.now()
    const step = (ts) => {
      const dt = Math.min(0.05, (ts - prev) / 1000) * speed.current
      prev = ts
      const w = boardRef.current.clientWidth - SIZE - 4
      const h = boardRef.current.clientHeight - SIZE - 4
      for (const it of items) {
        it.x += it.vx * dt; it.y += it.vy * dt
        if (it.x < 4) { it.x = 4; it.vx = Math.abs(it.vx) } else if (it.x > w) { it.x = w; it.vx = -Math.abs(it.vx) }
        if (it.y < 4) { it.y = 4; it.vy = Math.abs(it.vy) } else if (it.y > h) { it.y = h; it.vy = -Math.abs(it.vy) }
        const el = els.current[it.n]
        if (el) { el.style.left = it.x + 'px'; el.style.top = it.y + 'px' }
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [status, settings.moving, items, boardRef])

  const isFound = (n) => (desc ? n > cur : n < cur)

  const click = (n) => {
    if (status !== 'running' || isFound(n)) return
    if (n !== cur) {
      const el = els.current[n]
      el.classList.remove('wrong'); void el.offsetWidth; el.classList.add('wrong')
    }
    onHit(n)
  }

  const cls = 'board' + (!settings.remove ? ' keep' : '') + (settings.color ? ' recolor' : '')
  return (
    <div id="board" className={cls} ref={boardRef}>
      {items.map((it) => (
        <button key={it.n} ref={(el) => (els.current[it.n] = el)}
          className={'n' + (isFound(it.n) ? ' found' : '')}
          style={{ left: it.x, top: it.y }} onClick={() => click(it.n)}>
          {it.n}
        </button>
      ))}
      {children}
    </div>
  )
}
