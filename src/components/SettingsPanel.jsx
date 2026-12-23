import { useEffect } from 'react'
import Switch from './Switch'

const MUSIC_TRACKS = [
  { id: 'ambient', name: 'Ambient' },
  { id: 'pulse', name: 'Pulse' },
  { id: 'focus', name: 'Focus' },
]

// Everyday options, always visible.
export default function SettingsPanel({ settings, set }) {
  return (
    <section className="set">
      <h3>Game</h3>
        <div className="seg" role="group" aria-label="Counting order">
          {[[false, '↑ Ascending'], [true, '↓ Descending']].map(([value, label]) => (
            <button key={label} type="button" aria-pressed={settings.descending === value}
              onClick={() => set({ descending: value })}>{label}</button>
          ))}
        </div>
        <label className="sw numrow">
          Numbers (2–200)
          <input type="number" min="2" max="200" value={settings.count}
            onChange={(e) => set({ count: e.target.value })} />
        </label>
              <Switch label="Moving" checked={settings.moving} onChange={(v) => set({ moving: v })} />
        <Switch label="Number screen" checked={settings.focus} onChange={(v) => set({ focus: v })} />
    </section>
  )
}

export function SettingsModal({ settings, set, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div id="modal" className="open" role="dialog" aria-modal="true" aria-label="Settings" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="card set pop">
        <div className="grp">
          <h3>Movement</h3>
        <label className="rng">
          Speed <output>{settings.speed.toFixed(1)}x</output>
          <input type="range" min="0.2" max="3" step="0.1" value={settings.speed}
            disabled={!settings.moving} onChange={(e) => set({ speed: parseFloat(e.target.value) })} />
        </label>
              <Switch label="3-2-1 countdown" checked={settings.countdown} onChange={(v) => set({ countdown: v })} />
        </div>
        <div className="grp">
          <h3>Found numbers</h3>
        <Switch label="Remove found" checked={settings.remove} onChange={(v) => set({ remove: v })} />
        <Switch label="Change color after found" checked={settings.color} disabled={settings.remove}
          onChange={(v) => set({ color: v })} />
      </div>  
        <div className="grp">
          <h3>Sound</h3>
        <Switch label="Sound effects" checked={settings.sfx} onChange={(v) => set({ sfx: v })} />
        <Switch label="Music" checked={settings.music} onChange={(v) => set({ music: v })} />
        <label className="selectrow">
          Track
          <select value={settings.musicTrack} onChange={(e) => set({ musicTrack: e.target.value })}>
            {MUSIC_TRACKS.map((track) => <option key={track.id} value={track.id}>{track.name}</option>)}
          </select>
        </label>
      </div>
        <button autoFocus onClick={onClose}>Done</button>
      </div>
    </div>
  )
}
