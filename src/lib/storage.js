export const read = (k, f) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f } catch { return f } }
export const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage unavailable */ } }
export const loadHistory = () => read('tally-history', [])
export const saveHistory = (h) => write('tally-history', h.slice(0, 100))
