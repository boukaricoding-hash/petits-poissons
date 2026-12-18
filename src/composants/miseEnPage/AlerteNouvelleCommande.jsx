import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { suivreCommandes } from '../../services/serviceCommandesVendeur'

const NOMBRE_MAXIMUM = 3

// Bandeau jaune qui previent le vendeur de chaque nouvelle commande, sur toutes les pages vendeur
export default function AlerteNouvelleCommande() {
  const [alertes, setAlertes] = useState([])

  useEffect(() => {
    return suivreCommandes(({ type, commande }) => {
      if (type !== 'INSERT' || !commande?.id) return
      setAlertes((actuelles) =>
        [
          { id: commande.id, numero: commande.numero, client: commande.nom_client },
          ...actuelles.filter((a) => a.id !== commande.id),
        ].slice(0, NOMBRE_MAXIMUM)
      )
      // Vibration du telephone quand le navigateur l'autorise
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([200, 100, 200])
      }
    })
  }, [])

  function fermer(id) {
    setAlertes((actuelles) => actuelles.filter((a) => a.id !== id))
  }

  if (alertes.length === 0) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 z-40 px-3"
      style={{ top: 'calc(3.5rem + env(safe-area-inset-top))' }}
    >
      <ul className="mx-auto max-w-xl space-y-2 pt-2">
        {alertes.map((alerte) => (
          <li
            key={alerte.id}
            className="pointer-events-auto flex animate-pulse items-center gap-2 rounded-xl bg-amber-400 p-3 text-slate-900 shadow-lg"
          >
            <span aria-hidden="true">🔔</span>
            <Link
              to={`/vendeur/commandes/${alerte.id}`}
              onClick={() => fermer(alerte.id)}
              className="flex-1 text-sm font-semibold"
            >
              Nouvelle commande {alerte.numero}
              {alerte.client ? ` · ${alerte.client}` : ''}
            </Link>
            <button
              type="button"
              onClick={() => fermer(alerte.id)}
              aria-label="Fermer l’alerte"
              className="size-9 text-xl leading-none"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}