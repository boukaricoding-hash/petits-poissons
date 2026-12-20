import { NavLink } from 'react-router-dom'
import {
  NavCoeur,
  NavGrille,
  NavMaison,
  NavMessage,
  NavUtilisateur,
} from '../commun/IconesNavigation.jsx'
import { useMessagesNonLus } from '../../crochets/useMessagesNonLus.js'
import { useNombreFavoris } from '../../crochets/useNombreFavoris.js'

// Barre du bas façon WhatsApp : plate, de la couleur du fond, 5 onglets
export default function BarreBasse() {
  const { total: messagesNonLus } = useMessagesNonLus()
  const nombreFavoris = useNombreFavoris()

  const onglets = [
    { vers: '/', libelle: 'Accueil', Icone: NavMaison, fin: true, compteur: 0 },
    { vers: '/catalogue', libelle: 'Catalogue', Icone: NavGrille, compteur: 0 },
    { vers: '/favoris', libelle: 'Favoris', Icone: NavCoeur, compteur: nombreFavoris },
    { vers: '/messages', libelle: 'Messages', Icone: NavMessage, compteur: messagesNonLus },
    { vers: '/compte', libelle: 'Compte', Icone: NavUtilisateur, compteur: 0 },
  ]

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-nuit/5 bg-fond-page/95 backdrop-blur-md"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="mx-auto grid h-16 max-w-xl grid-cols-5">
        {onglets.map(({ vers, libelle, Icone, fin, compteur }) => (
          <li key={vers}>
            <NavLink
              to={vers}
              end={fin}
              className={({ isActive }) =>
                `flex h-full flex-col items-center justify-center gap-0.5 text-[11px] ${
                  isActive ? 'font-bold text-nuit' : 'font-medium text-[#566685]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {/* Pastille douce derriere l'icone de l'onglet actif */}
                  <span
                    className={`relative flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                      isActive ? 'bg-nuit/10' : ''
                    }`}
                  >
                    <Icone plein={isActive} />
                    {compteur > 0 && (
                      <span className="absolute right-1.5 top-0 flex min-w-4 items-center justify-center rounded-full bg-corail px-1 text-[10px] font-bold text-white ring-2 ring-fond-page">
                        {compteur > 9 ? '9+' : compteur}
                      </span>
                    )}
                  </span>
                  {libelle}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}