import { useEffect } from 'react'
import LineChart from './LineChart'
import { MSGS, MISS_PENALTY } from '../lib/grade'
import { fmt } from '../lib/stats'

export default function ResultsModal({ s, sum, gr, pbText, moving, onNext, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [onClose])

  const { splits, totalMs, N, misses, score } = s
  const g = gr.grade
  return (
    <div id="modal" className="open" role="dialog" aria-modal="true" aria-label="Results">
      <div className="card">
        <div className="top">
          <div>
            <div className="big">{fmt(totalMs)}</div>
            <div className="sub">
              Score {score} · {misses} miss{misses === 1 ? '' : 'es'}{s.desc ? ' · descending' : ''}{moving ? ' · moving' : ''}
              {pbText && <span className="pb"> · {pbText}</span>}
            </div>
          </div>
          <div className="grade" style={{ color: g.color }}>{g.k}</div>
        </div>
        <div className="msgline">{MSGS[g.k]}</div>

        <div className="ladder">
          {gr.tiers.map((t) => (
            <span key={t.k} className={'lp' + (t.k === g.k ? ' on' : '')} style={{ '--c': t.color }}>
              <b>{t.k}</b><small>{t.max === Infinity ? 'slower' : `≤ ${t.max.toFixed(2)}s`}</small>
            </span>
          ))}
        </div>
        <div className="cap">
          Your graded average: <b>{gr.eff.toFixed(2)}s</b> per number
          {misses ? ` (includes +${MISS_PENALTY / 1000}s per miss)` : ''}. Limits scale with game size{moving ? ' and speed' : ''}.
        </div>

        <div className="grid">
          <div className="cell g"><small>Best · #{splits[sum.best].n}</small><b>{fmt(sum.d[sum.best])}</b></div>
          <div className="cell y"><small>Median · #{splits[sum.mid].n}</small><b>{fmt(sum.median)}</b></div>
          <div className="cell r"><small>Worst · #{splits[sum.worst].n}</small><b>{fmt(sum.d[sum.worst])}</b></div>
          <div className="cell"><small>Average</small><b>{fmt(sum.avg)}</b></div>
          <div className="cell"><small>Numbers</small><b>{N}</b></div>
          <div className="cell"><small>Misses</small><b>{misses}</b></div>
        </div>

        <LineChart d={sum.d} nums={splits.map((x) => x.n)} best={sum.best} worst={sum.worst} mid={sum.mid} />

        <div className="row">
          <button className="ghost" onClick={onClose}>Review board</button>
          <button autoFocus onClick={onNext}>Next game</button>
        </div>
      </div>
    </div>
  )
}
