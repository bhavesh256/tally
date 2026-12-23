import Timer from './Timer'

export default function Header({ s, mult, onSettings, theme, toggleTheme, showSide, onToggleSide }) {
  return (
    <header>
      <span className="wordmark">Tally</span>
      <div className="stats">
        <span className="chip next">Next <b>{s.status === 'running' ? s.cur : '–'}</b></span>
        <span className="chip">Time <Timer status={s.status} startedAt={s.startedAt} totalMs={s.totalMs} /></span>
        <span className="chip">Found <b>{s.splits.length}/{s.N}</b></span>
        <span className="chip">Score <b>{s.score}</b></span>
        <span className="chip">Combo <b>x{mult}</b></span>
        <span className="chip">Misses <b>{s.misses}</b></span>
      </div>
      <div className="controls">
        <button className="ghost" onClick={onSettings}>⚙ Settings</button>
        <button className="ghost" onClick={toggleTheme}>{theme === 'dark' ? 'Light' : 'Dark'}</button>
        <button
          type="button"
          className="ghost icon"
          onClick={onToggleSide}
          title={showSide ? 'Hide side panel' : 'Show side panel'}
          aria-label={showSide ? 'Hide side panel' : 'Show side panel'}
          aria-pressed={!showSide}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="4" />
            <line x1="15" y1="3" x2="15" y2="21" />
          </svg>
        </button>
      </div>
    </header>
  )
}