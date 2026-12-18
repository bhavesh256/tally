import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header'
import Board from './components/Board'
import SettingsPanel from './components/SettingsPanel'
import LogPanel from './components/LogPanel'
import ResultsModal from './components/ResultsModal'
import { useGame } from './hooks/useGame'
import { summarize, fmt } from './lib/stats'
import { gradeFor } from './lib/grade'
import { sfx, musicOn, musicOff } from './lib/audio'
import { read, write, loadHistory, saveHistory } from './lib/storage'

const DEFAULTS = {
  count: 20, remove: true, color: true, moving: false, speed: 1,
  sfx: true, music: false, musicTrack: 'ambient', countdown: false,
}

export default function App() {
  const { s, start, reset, hit, mult } = useGame()
  // music always starts off: browsers only allow audio after a user gesture
  const [settings, setSettings] = useState(() => ({ ...DEFAULTS, ...read('tally-settings', {}), music: false }))
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  const [history, setHistory] = useState(loadHistory)
  const [played, setPlayed] = useState({ moving: false, speed: 1 })
  const [showResults, setShowResults] = useState(false)
  const [pbText, setPbText] = useState('')
  const [countdown, setCountdown] = useState(null)
  const [focusError, setFocusError] = useState('')
  const [boardFullscreen, setBoardFullscreen] = useState(false)
  const boardRef = useRef(null)
  const savedFor = useRef(0)
  const pendingCount = useRef(0)

  const set = (patch) => setSettings((p) => ({ ...p, ...patch }))
  useEffect(() => write('tally-settings', settings), [settings])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('tally-theme', theme) } catch { /* ignore */ }
  }, [theme])
  useEffect(() => {
    settings.music ? musicOn(settings.musicTrack) : musicOff()
  }, [settings.music, settings.musicTrack])
  useEffect(() => {
    const updateFullscreen = () => setBoardFullscreen(document.fullscreenElement === boardRef.current)
    const exitOnEscape = (event) => {
      if (event.key === 'Escape' && document.fullscreenElement === boardRef.current) document.exitFullscreen()
    }
    document.addEventListener('fullscreenchange', updateFullscreen)
    document.addEventListener('keydown', exitOnEscape)
    return () => {
      document.removeEventListener('fullscreenchange', updateFullscreen)
      document.removeEventListener('keydown', exitOnEscape)
    }
  }, [])

  const launch = useCallback((n) => {
    const board = boardRef.current
    if (!board) return
    if (settings.sfx) sfx.start()
    start(n, board.clientWidth, board.clientHeight)
  }, [settings.sfx, start])

  useEffect(() => {
    if (countdown === null) return
    const timeout = setTimeout(() => {
      if (countdown === 1) {
        setCountdown(null)
        launch(pendingCount.current)
      } else {
        setCountdown((current) => current - 1)
      }
    }, 1000)
    return () => clearTimeout(timeout)
  }, [countdown, launch])

  const begin = () => {
    const n = Math.max(2, Math.min(200, parseInt(settings.count, 10) || 20))
    set({ count: n }); setShowResults(false); setFocusError('')
    setPlayed({ moving: settings.moving, speed: settings.speed })
    if (settings.countdown) {
      reset()
      pendingCount.current = n
      setCountdown(3)
    } else {
      setCountdown(null)
      launch(n)
    }
  }

  const onReset = () => { setCountdown(null); reset() }
  const toggleBoardFullscreen = () => {
    const board = boardRef.current
    if (!board) return
    const action = document.fullscreenElement
      ? document.exitFullscreen()
      : board.requestFullscreen?.()
    if (!action) {
      setFocusError('Full screen is unavailable in this browser.')
      return
    }
    action.then(() => setFocusError('')).catch(() => setFocusError('Could not open full screen.'))
  }

  const onHit = (n) => {
    if (s.status !== 'running') return
    if (settings.sfx) n > s.cur ? sfx.wrong() : n === s.cur && sfx.hit(s.combo)
    hit(n)
  }

  const done = s.status === 'done'
  const sum = useMemo(() => (done ? summarize(s.splits, s.totalMs) : null), [done, s.splits, s.totalMs])
  const gr = useMemo(() => (done ? gradeFor(s.totalMs, s.misses, s.N, played.moving, played.speed) : null),
    [done, s.totalMs, s.misses, s.N, played])

  // On finish: sound, popup, and save to history (once per game).
  useEffect(() => {
    if (!done || savedFor.current === s.startedAt) return
    savedFor.current = s.startedAt
    if (settings.sfx) sfx.done()
    const prior = history.filter((h) => h.N === s.N && h.moving === played.moving)
    const best = prior.length ? Math.min(...prior.map((h) => h.totalMs)) : null
    setPbText(best === null ? '' : s.totalMs < best ? 'New personal best!' : 'Best ' + fmt(best))
    const entry = {
      id: Date.now(), at: Date.now(), N: s.N, totalMs: s.totalMs, score: s.score,
      misses: s.misses, grade: gr.grade.k, moving: played.moving, speed: played.speed
    }
    const next = [entry, ...history]
    setHistory(next); saveHistory(next); setShowResults(true)
  }, [done]) // eslint-disable-line

  return (
    <>
      <Header s={s} mult={mult} onStart={begin} onReset={onReset}
        onFocusScreen={toggleBoardFullscreen} focusError={focusError}
        theme={theme} toggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
      <main>
        <Board boardRef={boardRef} items={s.items} cur={s.cur} status={s.status} settings={settings} onHit={onHit}>
          {countdown !== null && <div className="countdown" aria-live="assertive">{countdown}</div>}
          {boardFullscreen && <button className="fullscreen-exit" onClick={toggleBoardFullscreen}>Exit full screen</button>}
          {s.status === 'idle' && (
            <div className="msg">Set your numbers, then press Start.<br />Tap 1, 2, 3… in order. Fast streaks build your combo.</div>
          )}
          {done && !showResults && <div className="msg">Done in {fmt(s.totalMs)}<br />Press Start to go again.</div>}
        </Board>
        <div className="side">
          <SettingsPanel settings={settings} set={set} />
          <LogPanel splits={s.splits} history={history}
            onClear={() => { setHistory([]); saveHistory([]) }} />
        </div>
      </main>
      {done && showResults && gr && (
        <ResultsModal s={s} sum={sum} gr={gr} pbText={pbText} moving={played.moving}
          onNext={begin} onClose={() => setShowResults(false)} />
      )}
    </>
  )
}
