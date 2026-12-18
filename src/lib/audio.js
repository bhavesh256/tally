// Tiny Web Audio synth: no audio files needed.
let ctx = null, master = null, musicGain = null, timer = null, step = 0, activeTrack = null

function ac() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}
const hz = (semi) => 440 * Math.pow(2, semi / 12) // semitones from A4
const PENTA = [0, 2, 4, 7, 9]

function tone(freq, t, dur, type = 'sine', vol = 0.15, dest) {
  const c = ac(), o = c.createOscillator(), g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.05)
}

export const sfx = {
  hit(combo) { // pitch climbs with the combo
    const t = ac().currentTime
    tone(hz(3 + PENTA[combo % 5] + 12 * Math.floor((combo % 15) / 5)), t, 0.18, 'triangle', 0.2)
  },
  wrong() {
    const t = ac().currentTime
    tone(150, t, 0.2, 'sawtooth', 0.1); tone(110, t + 0.07, 0.25, 'sawtooth', 0.09)
  },
  start() {
    const t = ac().currentTime
    tone(hz(3), t, 0.14, 'sine', 0.18); tone(hz(10), t + 0.1, 0.2, 'sine', 0.18)
  },
  done() {
    const t = ac().currentTime
      ;[3, 7, 10, 15].forEach((s, i) => tone(hz(s), t + i * 0.1, 0.4, 'sine', 0.2))
  },
}

const TRACKS = {
  ambient: { interval: 450, roots: [3, 0, -4, -2], notes: [0, 4, 7, 12, 14, 16], every: 2, chance: 0.4, bassEvery: 8, bassOctave: 24, bassDuration: 3.4, bassVolume: 0.16, noteDuration: 1.4, noteVolume: 0.07, type: 'triangle' },
  pulse: { interval: 300, roots: [0, -5, 2, -3], notes: [0, 3, 7, 10, 12, 15], every: 1, chance: 1, bassEvery: 4, bassOctave: 12, bassDuration: 1.8, bassVolume: 0.19, noteDuration: 0.55, noteVolume: 0.09, type: 'sawtooth' },
  focus: { interval: 650, roots: [0, -2, -5, -7], notes: [0, 2, 5, 7, 9, 12], every: 3, chance: 0.55, bassEvery: 6, bassOctave: 24, bassDuration: 4.2, bassVolume: 0.12, noteDuration: 2, noteVolume: 0.055, type: 'sine' },
}
export function musicOn(track = 'ambient') {
  if (timer && activeTrack === track) return
  musicOff()
  const c = ac()
  const style = TRACKS[track] || TRACKS.ambient
  activeTrack = track in TRACKS ? track : 'ambient'
  musicGain = c.createGain(); musicGain.gain.value = 0.55
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500
  musicGain.connect(lp); lp.connect(master)
  step = 0
  const play = () => {
    const t = c.currentTime + 0.05, root = style.roots[Math.floor(step / style.bassEvery) % style.roots.length]
    if (step % style.bassEvery === 0) tone(hz(root - style.bassOctave), t, style.bassDuration, 'sine', style.bassVolume, musicGain)
    if (step % style.every === 0 || Math.random() < style.chance) {
      const iv = style.notes[Math.floor(Math.random() * style.notes.length)]
      tone(hz(root + iv), t, style.noteDuration, style.type, style.noteVolume, musicGain)
    }
    step++
  }
  play(); timer = setInterval(play, style.interval)
}
export function musicOff() {
  if (timer) clearInterval(timer)
  timer = null
  activeTrack = null
  if (!musicGain) return
  const g = musicGain
  musicGain = null
  g.gain.cancelScheduledValues(ctx.currentTime); g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3)
  setTimeout(() => g.disconnect(), 400)
}
