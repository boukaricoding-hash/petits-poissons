const STYLES = {
  principal: 'bg-[#0b4f6c] text-white hover:bg-[#093f57] disabled:bg-[#0b4f6c]/50',
  secondaire: 'border border-[#0b4f6c] bg-white text-[#0b4f6c] hover:bg-slate-50 disabled:opacity-50',
  danger: 'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-600/50',
}

export default function Bouton({
  variante = 'principal',
  enChargement = false,
  type = 'button',
  className = '',
  disabled,
  children,
  ...reste
}) {
  return (
    <button
      type={type}
      disabled={disabled || enChargement}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold transition-colors disabled:cursor-not-allowed ${STYLES[variante]} ${className}`}
      {...reste}
    >
      {enChargement && (
        <span
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  )
}