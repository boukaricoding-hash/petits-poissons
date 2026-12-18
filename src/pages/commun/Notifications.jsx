import { useNavigate } from 'react-router-dom'
import Bouton from '../../composants/commun/Bouton.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import { useNotifications } from '../../crochets/useNotifications.js'
import { formaterDateHeure } from '../../utilitaires/dates.js'

// On n'ouvre que les liens internes (/...) : jamais d'adresse externe
function lienSur(lien) {
  return typeof lien === 'string' && lien.startsWith('/') && !lien.startsWith('//') ? lien : null
}

// Liste des notifications (client et vendeur)
export default function Notifications() {
  const navigate = useNavigate()
  const { notifications, nonLues, chargement, erreur, marquerLue, toutMarquerLu } =
    useNotifications()

  async function ouvrir(notification) {
    if (!notification.lue) await marquerLue(notification.id)
    const lien = lienSur(notification.lien)
    if (lien) navigate(lien)
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-6 pt-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-[#0b4f6c]">Notifications</h1>
        {nonLues > 0 && (
          <Bouton variante="secondaire" className="min-h-11 px-3 text-sm" onClick={toutMarquerLu}>
            Tout marquer comme lu
          </Bouton>
        )}
      </div>

      {chargement && <Chargement message="Chargement des notifications…" />}
      <div className="mt-3 empty:hidden">
        <MessageErreur>{erreur}</MessageErreur>
      </div>

      {!chargement && !erreur && notifications.length === 0 && (
        <p className="mt-8 text-center text-slate-600">Aucune notification pour le moment.</p>
      )}

      {notifications.length > 0 && (
        <ul className="mt-3 space-y-2">
          {notifications.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => ouvrir(n)}
                className={`block w-full rounded-xl p-3 text-left shadow-sm ${
                  n.lue ? 'bg-white' : 'bg-white ring-2 ring-[#1d7ea6]/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-slate-900 ${n.lue ? 'font-medium' : 'font-bold'}`}>{n.titre}</p>
                  {!n.lue && (
                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-red-600" aria-label="Non lue" />
                  )}
                </div>
                {n.texte && <p className="mt-0.5 line-clamp-2 text-sm text-slate-600">{n.texte}</p>}
                <p className="mt-1 text-xs text-slate-500">{formaterDateHeure(n.cree_le)}</p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}