// Une carte de chiffre pour le tableau de bord
export default function CarteStatistique({ libelle, valeur, aide = '', accent = false }) {
  return (
    <div
      className={`rounded-xl p-4 ${
        accent ? 'bg-[#0b4f6c] text-white' : 'bg-white text-slate-900'
      }`}
    >
      <p className={`text-sm ${accent ? 'text-white/80' : 'text-slate-600'}`}>{libelle}</p>
      <p className="mt-1 text-2xl font-bold">{valeur}</p>
      {aide && (
        <p className={`mt-1 text-xs ${accent ? 'text-white/70' : 'text-slate-500'}`}>{aide}</p>
      )}
    </div>
  )
}