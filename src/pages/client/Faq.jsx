import Chargement from '../../composants/commun/Chargement.jsx'
import { useDonnees } from '../../crochets/useDonnees.js'
import { listerFaq } from '../../services/serviceBoutique.js'

export default function Faq() {
  const { donnees, erreur, chargement } = useDonnees(listerFaq)
  if (chargement) return <Chargement />
  if (erreur || !donnees) {
    return <p className="px-4 py-10 text-center text-red-600">{erreur || 'Page indisponible.'}</p>
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-8 pt-4">
      <h1 className="text-xl font-bold text-[#0b4f6c]">Questions fréquentes</h1>
      {donnees.length === 0 ? (
        <p className="mt-4 text-slate-600">Aucune question pour le moment.</p>
      ) : (
        <div className="mt-4 space-y-2">
          {donnees.map((q) => (
            <details key={q.id} className="rounded-xl bg-white p-4 shadow-sm">
              <summary className="cursor-pointer font-semibold text-slate-900">{q.question}</summary>
              <p className="mt-2 whitespace-pre-line text-slate-700">{q.reponse}</p>
            </details>
          ))}
        </div>
      )}
    </div>
  )
}