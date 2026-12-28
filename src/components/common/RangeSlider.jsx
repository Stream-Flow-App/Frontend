/** The line for the place in a song and for the volume. onChange gets the number. */
export default function RangeSlider({ label, value, max, step, onChange, className = '', ...input }) {
  const filled = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <input
      type="range"
      aria-label={label}
      min="0"
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ '--filled': `${filled}%` }}
      className={`slider ${className}`}
      {...input}
    />
  )
}
