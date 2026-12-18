export default function Chargement({ pleinEcran = false, message = 'Chargement…' }) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-3 text-slate-600 ${
        pleinEcran ? 'min-h-dvh' : 'py-10'
      }`}
    >
      <span
        className="size-8 animate-spin rounded-full border-4 border-[#0b4f6c] border-t-transparent"
        aria-hidden="true"
      />
      <p className="text-sm">{message}</p>
    </div>
  )
}