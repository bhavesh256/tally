import Timer from './Timer'

const Sun = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
const Moon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>

export default function Header({ s, mult, onStart, onReset, onFocusScreen, focusError, theme, toggleTheme }) {
  return (
    <header>
      <div className="left">
        <Timer status={s.status} startedAt={s.startedAt} totalMs={s.totalMs} />
        <div className="stats">
          <span className="chip">Next <b>{s.status === 'running' ? s.cur : '–'}</b></span>
          <span className="chip"><b>{s.N ? s.cur - 1 : 0} / {s.N}</b></span>
          <span className="chip">Score <b>{s.score}</b></span>
          <span className="chip combo">Combo <b>x{mult}</b></span>
          <span className="chip">Misses <b>{s.misses}</b></span>
        </div>
      </div>
      <div className="controls">
        <button onClick={onStart}>Start</button>
        <button className="ghost" onClick={onReset}>Reset</button>
        <button className="ghost" onClick={onFocusScreen} title="Show only the number screen">Number screen</button>
        <button className="ghost icon" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title="Toggle theme">
          {theme === 'dark' ? <Sun /> : <Moon />}
        </button>
        {focusError && <span className="focus-error" role="status">{focusError}</span>}
      </div>
    </header>
  )
}
