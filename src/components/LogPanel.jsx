import { useState } from 'react'
import SplitsPanel from './SplitsPanel'
import HistoryPanel from './HistoryPanel'

export default function LogPanel({ splits, history, onClear }) {
  const [tab, setTab] = useState('splits')
  return (
    <aside>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'splits'} className={tab === 'splits' ? 'on' : ''} onClick={() => setTab('splits')}>Splits</button>
        <button role="tab" aria-selected={tab === 'history'} className={tab === 'history' ? 'on' : ''} onClick={() => setTab('history')}>History</button>
      </div>
      {tab === 'splits' ? <SplitsPanel splits={splits} /> : <HistoryPanel history={history} onClear={onClear} />}
    </aside>
  )
}
