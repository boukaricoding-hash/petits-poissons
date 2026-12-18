import { NavLink } from 'react-router-dom'
import {
  IconeGrille,
  IconeMaison,
  IconeMessage,
  IconePanier,
  IconeUtilisateur,
} from '../commun/Icones.jsx'

const ONGLETS = [
  { vers: '/', libelle: 'Accueil', Icone: IconeMaison, fin: true },
  { vers: '/catalogue', libelle: 'Catalogue', Icone: IconeGrille },
  { vers: '/panier', libelle: 'Panier', Icone: IconePanier },
  { vers: '/messages', libelle: 'Messages', Icone: IconeMessage },
  { vers: '/compte', libelle: 'Compte', Icone: IconeUtilisateur },
]

export default function BarreBasse() {
  return (
    <nav
      aria-label="Navigation principale"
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
                  isActive ? 'text-[#0b4f6c]' : 'text-slate-500'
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