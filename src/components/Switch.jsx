export default function Switch({ label, checked, onChange, disabled }) {
  return (
    <label className="sw">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <i />{label}
    </label>
  )
}
