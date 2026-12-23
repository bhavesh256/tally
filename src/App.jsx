import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header'
import Board from './components/Board'
import SettingsPanel, { SettingsModal } from './components/SettingsPanel'
import LogPanel from './components/LogPanel'
import ResultsModal from './components/ResultsModal'
import { useGame } from './hooks/useGame'
import { summarize, fmt } from './lib/stats'
import { gradeFor } from './lib/grade'
import { sfx, musicOn, musicOff } from './lib/audio'
import { read, write, loadHistory, saveHistory } from './lib/storage'

const DEFAULTS = {
  count: 20, remove: true, color: true, moving: false, speed: 1,
  descending: false, focus: false, sfx: true, music: false, musicTrack: 'ambient', countdown: false,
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
  const [showSettings, setShowSettings] = useState(false)
  const [showSide, setShowSide] = useState(() => read('tally-show-side', true))
  const [backIn, setBackIn] = useState(null)
  const boardRef = useRef(null)
  const savedFor = useRef(0)
  const pendingCount = useRef(0)

  const set = (patch) => setSettings((p) => ({ ...p, ...patch }))
  useEffect(() => write('tally-settings', settings), [settings])
  useEffect(() => write('tally-show-side', showSide), [showSide])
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
    start(n, board.clientWidth, board.clientHeight, settings.descending)
  }, [settings.sfx, settings.descending, start])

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
    set({ count: n }); setShowResults(false); setFocusError(''); setBackIn(null)
    setPlayed({ moving: settings.moving, speed: settings.speed })
    if (settings.countdown) {
      reset()
      pendingCount.current = n
      setCountdown(3)
    } else {
      setCountdown(null)
    }
    const go = () => { if (!settings.countdown) launch(n) }
    const board = boardRef.current
    if (!settings.focus || document.fullscreenElement) return go()
    if (!board.requestFullscreen) { setFocusError('Full screen is unavailable in this browser.'); return go() }
    // wait for the resize so numbers are spread over the whole screen
    board.requestFullscreen().then(() => setTimeout(go, 150))
      .catch(() => { setFocusError('Could not open full screen.'); go() })
  }

  // Number screen: after a game, go back to normal unless the player picks Play again.
  useEffect(() => {
    if (backIn === null) return
    if (backIn === 0 || !boardFullscreen) {
      setBackIn(null); setShowResults(true)
      if (document.fullscreenElement) document.exitFullscreen()
      return
    }
    const t = setTimeout(() => setBackIn(backIn - 1), 1000)
    return () => clearTimeout(t)
  }, [backIn, boardFullscreen])

  const onReset = () => { setCountdown(null); setBackIn(null); setShowResults(false); reset() }
  const exitFullscreen = () => document.exitFullscreen?.()

  const onHit = (n) => {
    if (s.status !== 'running') return
    if (settings.sfx) n === s.cur ? sfx.hit(s.combo) : sfx.wrong()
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
    const prior = history.filter((h) => h.N === s.N && h.moving === played.moving && !!h.desc === s.desc)
    const best = prior.length ? Math.min(...prior.map((h) => h.totalMs)) : null
    setPbText(best === null ? '' : s.totalMs < best ? 'New personal best!' : 'Best ' + fmt(best))
    const entry = {
      id: Date.now(), at: Date.now(), N: s.N, desc: s.desc, totalMs: s.totalMs, score: s.score,
      misses: s.misses, grade: gr.grade.k, moving: played.moving, speed: played.speed
    }
    const next = [entry, ...history]
    setHistory(next); saveHistory(next)
    if (document.fullscreenElement) setBackIn(5)
    else setShowResults(true)
  }, [done]) // eslint-disable-line

  return (
    <>
      <Header
        s={s}
        mult={mult}
        onSettings={() => setShowSettings(true)}
        theme={theme}
        toggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        showSide={showSide}
        onToggleSide={() => setShowSide((v) => !v)}
      />
      <main>
        <Board boardRef={boardRef} items={s.items} cur={s.cur} desc={s.desc} status={s.status} settings={settings} onHit={onHit}>
          {countdown !== null && <div className="countdown" aria-live="assertive">{countdown}</div>}
          {boardFullscreen && <button className="fullscreen-exit" onClick={exitFullscreen}>Exit full screen</button>}
          {countdown === null && (s.status === 'idle' || (done && !showResults)) && (
            <div className="msg">
              <h2>{done ? `Done in ${fmt(s.totalMs)}` : settings.descending ? `${settings.count} down to 1` : `1 up to ${settings.count}`}</h2>
              <button className="play" onClick={begin}>{done ? 'Play again' : 'Start'}</button>
              {backIn !== null && <p>Back to normal screen in {backIn}s</p>}
            </div>
          )}
        </Board>
        <div className={showSide ? 'side' : 'side hidden'} aria-hidden={!showSide}>
          <div className="actions">
            <button onClick={begin}>Start</button>
            <button className="ghost" onClick={onReset}>Reset</button>
          </div>
          {focusError && <span className="focus-error" role="status">{focusError}</span>}
          <SettingsPanel settings={settings} set={set} />
          <LogPanel splits={s.splits} history={history}
            onClear={() => { setHistory([]); saveHistory([]) }} />
        </div>
      </main>
      {showSettings && <SettingsModal settings={settings} set={set} onClose={() => setShowSettings(false)} />}
      {done && showResults && gr && (
        <ResultsModal s={s} sum={sum} gr={gr} pbText={pbText} moving={played.moving}
          onNext={begin} onClose={() => setShowResults(false)} />
      )}
    </>
  )
}