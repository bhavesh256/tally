import { fmt } from '../lib/stats'

export default function SplitsPanel({ splits }) {
  if (!splits.length) return <div className="empty">Your times will appear here.</div>
  return (
    <table>
      <thead><tr><th>Number</th><th>At</th><th>Delta</th></tr></thead>
      <tbody>
        {splits.map((s) => (
          <tr key={s.n}><td>{s.n}</td><td>{fmt(s.at)}</td><td className="d">+{fmt(s.delta)}</td></tr>
        ))}
      </tbody>
    </table>
  )
}
