import { useRegisterSW } from 'virtual:pwa-register/react'

const UNE_HEURE = 60 * 60 * 1000

// Carte "Nouvelle version disponible" : la mise a jour ne s'applique que si le client accepte
function InvitationMiseAJour() {
  const {
    needRefresh: [nouvelleVersion, setNouvelleVersion],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_adresse, enregistrement) {
      if (!enregistrement) return
      // Cherche une nouvelle version toutes les heures si l'application reste ouverte
      setInterval(() => {
        enregistrement.update()
      }, UNE_HEURE)
    },
  })

  if (!nouvelleVersion) return null

  return (
    <div
      role="alert"
      className="fixed inset-x-0 top-[calc(0.5rem+env(safe-area-inset-top))] z-50 px-4"
    >
      <div className="mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-marine px-4 py-3 text-white shadow-lg">
        <p className="flex-1 text-sm font-semibold">Nouvelle version disponible</p>
        <button
          type="button"
          onClick={() => updateServiceWorker(true)}
          className="shrink-0 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-marine active:opacity-80"
        >
          Mettre à jour
        </button>
        <button
          type="button"
          onClick={() => setNouvelleVersion(false)}
          className="shrink-0 px-1 text-sm text-white/80"
        >
          Plus tard
        </button>
      </div>
    </div>
  )
}

export default InvitationMiseAJour