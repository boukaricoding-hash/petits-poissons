import { Link } from 'react-router-dom'
import { useNotifications } from '../../crochets/useNotifications.js'
import { IconeCloche } from '../commun/IconesChat.jsx'

// Cloche des notifications.
// clair = style de la barre du haut cliente (rond gris-bleu, petit point orange).
// Sans clair = style d'origine (espace vendeur, fond sombre, nombre de non lues).
export default function BoutonCloche({ vers, clair = false }) {
  const { nonLues } = useNotifications()
  const libelle = nonLues > 0 ? `Notifications : ${nonLues} non lues` : 'Notifications'

  if (clair) {
    return (
      <Link
        to={vers}
        aria-label={libelle}
        className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-bouton-gris text-nuit"
      >
        <IconeCloche />
        {nonLues > 0 && (
          <span className="absolute right-2.5 top-2.5 size-2.5 rounded-full bg-corail ring-2 ring-bouton-gris" />
        )}
      </Link>
    )
  }

  return (
    <Link
      to={vers}
      aria-label={libelle}
      className="relative flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/15"
    >
      <IconeCloche />
      {nonLues > 0 && (
        <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
          {nonLues > 9 ? '9+' : nonLues}
        </span>
      )}
    </Link>
  )
}