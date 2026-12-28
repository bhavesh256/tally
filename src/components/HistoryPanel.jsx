import { useState } from 'react'
import { fmt } from '../lib/stats'
import { GRADE_COLOR } from '../lib/grade'
import HistoryModal from './HistoryModal'

export default function HistoryPanel({ history, onClear }) {
  const [sure, setSure] = useState(false)
  const [showFullHistory, setShowFullHistory] = useState(false)
  if (!history.length) {
    return (
      <>
        <div className="empty">Finished games are saved here, in this browser.</div>
        <div className="hfoot">
          <button className="ghost small" onClick={() => setShowFullHistory(true)}>Full-screen history</button>
        </div>
        {showFullHistory && <HistoryModal history={history} onClose={() => setShowFullHistory(false)} onClear={onClear} />}
      </>
    )
  }
  const bestScore = Math.max(...history.map((h) => h.score))
  return (
    <>
      <div>
        <div className="hsum">
          <span>{history.length} {history.length === 1 ? 'game' : 'games'} · best score <b>{bestScore}</b></span>
          <button className="ghost small" onClick={() => setShowFullHistory(true)}>Full screen</button>
        </div>
        <ul className="hist">
          {history.map((h) => (
            <li key={h.id}>
              <div>
                <div className="h1">{h.N} numbers · {fmt(h.totalMs)}{h.desc ? ' · desc' : ''}{h.moving ? ' · moving' : ''}</div>
                <div className="h2">
                  {new Date(h.at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} · score {h.score} · {h.misses} miss{h.misses === 1 ? '' : 'es'}
                </div>
              </div>
              <span className="gb" style={{ color: GRADE_COLOR[h.grade] }}>{h.grade}</span>
            </li>
          ))}
        </ul>
        <div className="hfoot">
          <button className="ghost small" onClick={() => (sure ? (onClear(), setSure(false)) : setSure(true))}
            onBlur={() => setSure(false)}>{sure ? 'Tap again to confirm' : 'Clear history'}</button>
        </div>
      </div>
      {showFullHistory && <HistoryModal history={history} onClose={() => setShowFullHistory(false)} onClear={onClear} />}
    </>
  )
}
