import { Link } from 'react-router-dom'

const LIENS = [
  { vers: '/apropos', libelle: 'À propos : qui est derrière cette application' },
  { vers: '/faq', libelle: 'Questions fréquentes' },
  { vers: '/infos/conditions-achat', libelle: "Conditions d'achat et de paiement" },
  { vers: '/infos/livraison', libelle: 'Conditions de livraison' },
]

// Petite liste de liens qui rassurent le client (affichee sur la page Compte)
export default function LiensInformations() {
  return (
    <nav aria-label="Informations" className="mt-8">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Informations</h2>
      <ul className="mt-2 divide-y divide-slate-100 rounded-2xl bg-white shadow-sm">
        {LIENS.map(({ vers, libelle }) => (
          <li key={vers}>
            <Link to={vers} className="flex min-h-12 items-center justify-between px-4 text-slate-800">
              <span>{libelle}</span>
              <span aria-hidden="true" className="text-slate-400">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}