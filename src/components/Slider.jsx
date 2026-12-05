export default function Slider({ label, value, onChange, className = '', min = 0, max = 1, step = 0.01 }) {
  return (
    <input
      className={`slider ${className}`}
      type="range"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}
