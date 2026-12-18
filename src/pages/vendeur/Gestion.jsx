import { Link } from 'react-router-dom'
import { REFERENTIELS } from '../../configuration/referentiels.js'

// Page d'accueil de la gestion : un lien vers chaque liste
export default function Gestion() {
  const liens = [
    {
      vers: '/vendeur/gestion/stock',
      titre: 'Stock',
      description: 'Entrées, pertes et corrections de stock, avec l’historique.',
    },
    ...Object.entries(REFERENTIELS).map(([cle, config]) => ({
      vers: `/vendeur/gestion/${cle}`,
      titre: config.titre,
      description: config.description,
    })),
  ]

  return (
    <div className="mx-auto max-w-xl px-4 pb-6 pt-4">
      <h1 className="text-xl font-bold text-[#0b4f6c]">Gestion</h1>
      <ul className="mt-3 space-y-2">
        {liens.map((lien) => (
          <li key={lien.vers}>
            <Link to={lien.vers} className="block rounded-xl bg-white p-4 shadow-sm">
              <p className="font-semibold text-slate-900">{lien.titre}</p>
              <p className="mt-0.5 text-sm text-slate-600">{lien.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}