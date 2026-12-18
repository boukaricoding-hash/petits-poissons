import { Link } from 'react-router-dom'
import { useNotifications } from '../../crochets/useNotifications.js'
import { IconeCloche } from '../commun/IconesChat.jsx'

// Cloche des notifications avec le nombre de non lues
export default function BoutonCloche({ vers }) {
  const { nonLues } = useNotifications()
  return (
    <Link
      to={vers}
      aria-label={nonLues > 0 ? `Notifications : ${nonLues} non lues` : 'Notifications'}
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