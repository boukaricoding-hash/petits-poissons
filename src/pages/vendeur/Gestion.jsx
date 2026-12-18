import { Link } from 'react-router-dom'
import { REFERENTIELS } from '../../configuration/referentiels.js'
import { TABLES_SIMPLES } from '../../configuration/tablesSimples.js'

// Page d'accueil de la gestion : un lien vers chaque liste
export default function Gestion() {
  const liens = [
    {
      vers: '/vendeur/gestion/statistiques',
      titre: 'Statistiques et bénéfice réel',
      description: 'Ventes, dépenses et bénéfice par jour, produits les plus vendus, clients fidèles.',
    },
    {
      vers: '/vendeur/gestion/photos',
      titre: 'Photos de la boutique',
      description: 'Toi, ton étal et le marché : affichés sur la page À propos.',
    },
    {
      vers: '/vendeur/gestion/boutique',
      titre: 'Ma boutique',
      description: 'Page « À propos », engagements, horaires et conditions affichés aux clients.',
    },
    ...Object.entries(TABLES_SIMPLES).map(([cle, config]) => ({
      vers: `/vendeur/gestion/liste/${cle}`,
      titre: config.titre,
      description: config.description,
    })),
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