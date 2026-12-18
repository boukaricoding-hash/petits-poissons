export default function Etoiles({ note, className = '' }) {
  const arrondie = Math.max(0, Math.min(5, Math.round(note)))
  return (
    <span
      className={`text-amber-500 ${className}`}
      role="img"
      aria-label={`${Number(note).toFixed(1)} sur 5`}
    >
      {'★'.repeat(arrondie)}
      <span className="text-gray-300">{'★'.repeat(5 - arrondie)}</span>
    </span>
  )
}
