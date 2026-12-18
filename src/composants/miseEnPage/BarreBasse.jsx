import { NavLink } from 'react-router-dom'
import {
  IconeGrille,
  IconeMaison,
  IconeMessage,
  IconePanier,
  IconeUtilisateur,
} from '../commun/Icones.jsx'
import { useMessagesNonLus } from '../../crochets/useMessagesNonLus.js'
import { usePanier } from '../../crochets/usePanier.js'

const ONGLETS = [
  { vers: '/', libelle: 'Accueil', Icone: IconeMaison, fin: true },
  { vers: '/catalogue', libelle: 'Catalogue', Icone: IconeGrille },
  { vers: '/panier', libelle: 'Panier', Icone: IconePanier },
  { vers: '/messages', libelle: 'Messages', Icone: IconeMessage },
  { vers: '/compte', libelle: 'Compte', Icone: IconeUtilisateur },
]

export default function BarreBasse() {
  const { nombreArticles } = usePanier()
  const { total: messagesNonLus } = useMessagesNonLus()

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
                `relative flex h-full flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                  isActive ? 'text-[#0b4f6c]' : 'text-slate-500'
                }`
              }
            >
              <Icone />
              {libelle}
              {vers === '/panier' && nombreArticles > 0 && (
                <span className="absolute right-1/4 top-1.5 flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                  {nombreArticles}
                </span>
              )}
              {vers === '/messages' && messagesNonLus > 0 && (
                <span className="absolute right-1/4 top-1.5 flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                  {messagesNonLus > 9 ? '9+' : messagesNonLus}
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}