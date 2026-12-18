import { NavLink } from 'react-router-dom'
import {
  IconeGrille,
  IconeMaison,
  IconePanier,
  IconeReglages,
  IconeSac,
} from '../commun/Icones.jsx'

const ONGLETS = [
  { vers: '/vendeur', libelle: 'Tableau', Icone: IconeMaison, fin: true },
  { vers: '/vendeur/commandes', libelle: 'Commandes', Icone: IconePanier },
  { vers: '/vendeur/produits', libelle: 'Produits', Icone: IconeGrille },
  { vers: '/vendeur/gestion', libelle: 'Gestion', Icone: IconeReglages },
  { vers: '/', libelle: 'Boutique', Icone: IconeSac, fin: true },
]

export default function MenuVendeur() {
  return (
    <nav
      aria-label="Menu vendeur"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="mx-auto grid h-16 max-w-xl grid-cols-5">
        {ONGLETS.map(({ vers, libelle, Icone, fin }) => (
          <li key={vers}>
            <NavLink
              to={vers}
              end={fin}
              className={({ isActive }) =>
                `flex h-full flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                  isActive && vers !== '/' ? 'text-[#0b4f6c]' : 'text-slate-500'
                }`
              }
            >
              <Icone />
              {libelle}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}