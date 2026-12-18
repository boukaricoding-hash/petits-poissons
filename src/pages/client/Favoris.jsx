import { useState } from 'react'
import { Link } from 'react-router-dom'
import Chargement from '../../composants/commun/Chargement.jsx'
import { useDonnees } from '../../crochets/useDonnees.js'
import { listerMesFavoris, retirerFavori } from '../../services/serviceListeFavoris.js'
import { formaterPrix } from '../../utilitaires/formaterPrix.js'

export default function Favoris() {
  const { donnees, erreur, chargement, recharger } = useDonnees(listerMesFavoris)
  const [message, setMessage] = useState('')

  async function retirer(id) {
    setMessage('')
    try {
      await retirerFavori(id)
      recharger()
    } catch (e) {
      setMessage(e.message)
    }
  }

  if (chargement) return <Chargement />

  return (
    <div className="mx-auto max-w-xl px-4 pb-6 pt-4">
      <h1 className="text-xl font-bold text-[#0b4f6c]">Mes favoris</h1>

      {(erreur || message) && (
        <p role="alert" className="mt-3 text-sm text-red-600">{erreur || message}</p>
      )}

      {donnees && donnees.length === 0 && (
        <div className="mt-4 text-slate-600">
          <p>Vous n’avez pas encore de favori.</p>
          <Link to="/catalogue" className="mt-3 flex min-h-12 items-center justify-center rounded-xl bg-[#0b4f6c] font-semibold text-white">
            Voir le catalogue
          </Link>
        </div>
      )}

      <ul className="mt-3 space-y-2">
        {(donnees ?? []).map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
            <Link to={`/produit/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
              {p.image ? (
                <img src={p.image} alt="" loading="lazy" className="size-16 shrink-0 rounded-lg object-cover" />
              ) : (
                <span className="size-16 shrink-0 rounded-lg bg-slate-200" aria-hidden="true" />
              )}
              <span className="min-w-0">
                <span className="block truncate font-semibold text-slate-900">{p.nom}</span>
                {p.prixMin !== null && (
                  <span className="block text-sm text-slate-600">À partir de {formaterPrix(p.prixMin)}</span>
                )}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => retirer(p.id)}
              className="min-h-12 rounded-xl border border-red-300 px-3 text-sm font-medium text-red-600"
            >
              Retirer
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}