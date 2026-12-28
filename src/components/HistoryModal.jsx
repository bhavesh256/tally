import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { fmt } from '../lib/stats'
import { GRADE_COLOR } from '../lib/grade'

export default function HistoryModal({ history, onClose, onClear }) {
  const [sure, setSure] = useState(false)

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  const bestScore = history.length ? Math.max(...history.map((game) => game.score)) : 0
  const fastest = history.length ? Math.min(...history.map((game) => game.totalMs)) : 0

  return createPortal(
    <div id="history-modal" role="dialog" aria-modal="true" aria-labelledby="history-title">
      <section className="history-dialog">
        <header className="history-head">
          <div>
            <h2 id="history-title">Game history</h2>
            <p>{history.length ? `${history.length} ${history.length === 1 ? 'game' : 'games'} · best score ${bestScore} · fastest ${fmt(fastest)}` : 'No games yet'}</p>
          </div>
          <button className="ghost icon" onClick={onClose} aria-label="Close history">×</button>
        </header>
        {history.length ? (
          <div className="history-table-wrap">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Date</th><th>Numbers</th><th>Time</th><th>Score</th>
                  <th>Misses</th><th>Grade</th><th>Mode</th>
                </tr>
              </thead>
              <tbody>
                {history.map((game, index) => (
                  <tr key={game.id ?? `${game.at}-${index}`}>
                    <td>{new Date(game.at).toLocaleString([], {
                      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                    })}</td>
                    <td>{game.N} {game.desc ? '↓' : '↑'}</td>
                    <td>{fmt(game.totalMs)}</td>
                    <td>{game.score}</td>
                    <td>{game.misses}</td>
                    <td className="history-grade" style={{ color: GRADE_COLOR[game.grade] }}>{game.grade || '—'}</td>
                    <td>{game.moving ? `Moving${game.speed ? ` · ${game.speed.toFixed(1)}x` : ''}` : 'Still'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty history-empty">Finished games will appear here, with their times, scores and grades.</div>
        )}
        <footer className="history-foot">
          <button className="ghost small" onClick={() => (sure ? (onClear(), setSure(false)) : setSure(true))}
            onBlur={() => setSure(false)} disabled={!history.length}>
            {sure ? 'Tap again to confirm' : 'Clear history'}
          </button>
          <button onClick={onClose}>Close</button>
        </footer>
      </section>
    </div>,
    document.body
  )
}
