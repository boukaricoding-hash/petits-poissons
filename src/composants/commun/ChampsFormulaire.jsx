import { useId } from 'react'

const BASE =
  'w-full rounded-xl border border-slate-300 bg-white text-base outline-none focus:border-[#0b4f6c] focus:ring-2 focus:ring-[#0b4f6c]/30'

// Liste deroulante avec son libelle
export function Selection({ label, className = '', children, ...reste }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <select id={id} className={`min-h-12 px-3 ${BASE}`} {...reste}>
        {children}
      </select>
    </div>
  )
}

// Zone de texte sur plusieurs lignes avec son libelle
export function ZoneTexte({ label, className = '', rows = 3, ...reste }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <textarea id={id} rows={rows} className={`p-3 ${BASE}`} {...reste} />
    </div>
  )
}

// Case a cocher avec son texte
export function CaseACocher({ children, className = '', ...reste }) {
  return (
    <label className={`flex items-center gap-2 text-sm text-slate-700 ${className}`}>
      <input type="checkbox" className="size-5 accent-[#0b4f6c]" {...reste} />
      {children}
    </label>
  )
}