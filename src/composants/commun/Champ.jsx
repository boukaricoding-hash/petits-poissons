import { useId, useState } from 'react'

export default function Champ({ label, erreur, prefixe, type = 'text', className = '', ...reste }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const estMotDePasse = type === 'password'

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div
        className={`flex items-center rounded-xl border bg-white focus-within:border-[#0b4f6c] focus-within:ring-2 focus-within:ring-[#0b4f6c]/30 ${
          erreur ? 'border-red-500' : 'border-slate-300'
        }`}
      >
        {prefixe && <span className="pl-4 text-base text-slate-500">{prefixe}</span>}
        <input
          id={id}
          type={estMotDePasse && visible ? 'text' : type}
          aria-invalid={Boolean(erreur)}
          className={`min-h-12 w-full flex-1 bg-transparent pr-4 text-base outline-none ${
            prefixe ? 'pl-2' : 'pl-4'
          }`}
          {...reste}
        />
        {estMotDePasse && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="px-4 text-sm font-medium text-[#0b4f6c]"
          >
            {visible ? 'Masquer' : 'Afficher'}
          </button>
        )}
      </div>
      {erreur && <p className="mt-1 text-sm text-red-600">{erreur}</p>}
    </div>
  )
}