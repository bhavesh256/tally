import { useEffect, useRef } from 'react'
import { fmt } from '../lib/stats'

// Updates the DOM directly each frame so the rest of the app doesn't re-render.
export default function Timer({ status, startedAt, totalMs }) {
  const ref = useRef(null)
  useEffect(() => {
    if (status !== 'running') { ref.current.textContent = fmt(totalMs || 0); return }
    let raf
    const tick = () => { ref.current.textContent = fmt(performance.now() - startedAt); raf = requestAnimationFrame(tick) }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [status, startedAt, totalMs])
  return <div className="time" ref={ref}>0.00s</div>
}
