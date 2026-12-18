import { useCallback } from 'react'
import { useParams } from 'react-router-dom'
import Chargement from '../../composants/commun/Chargement.jsx'
import { useDonnees } from '../../crochets/useDonnees.js'
import { lirePageLegale } from '../../services/serviceBoutique.js'

// /infos/conditions-achat, /infos/livraison
export default function PageLegale() {
  const { slug } = useParams()
  const chargeur = useCallback(() => lirePageLegale(slug), [slug])
  const { donnees, erreur, chargement } = useDonnees(chargeur)

  if (chargement) return <Chargement />
  if (erreur) return <p className="px-4 py-10 text-center text-red-600">{erreur}</p>
  if (!donnees) return <p className="px-4 py-10 text-center text-slate-600">Page introuvable.</p>

  return (
    <div className="mx-auto max-w-xl px-4 pb-8 pt-4">
      <h1 className="text-xl font-bold text-[#0b4f6c]">{donnees.titre}</h1>
      <div className="mt-3 space-y-3 text-slate-700">
        {donnees.contenu
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .map((ligne, i) => (
            <p key={i}>{ligne}</p>
          ))}
      </div>
    </div>
  )
}