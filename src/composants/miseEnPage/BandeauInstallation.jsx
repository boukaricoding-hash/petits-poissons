import { useEffect, useState } from 'react'

// Detecte si l'application est deja installee (ouverte en plein ecran)
function estInstallee() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

// Detecte un iPhone ou un iPad
function estAppareilApple() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent)
}

// Bandeau fixe en bas de l'ecran : reste visible tant que l'application n'est pas installee
function BandeauInstallation() {
  const [evenementInstallation, setEvenementInstallation] = useState(null)
  const [installee, setInstallee] = useState(estInstallee)
  const [ferme, setFerme] = useState(false)
  const estApple = estAppareilApple()

  useEffect(() => {
    // Android : on garde la proposition de Chrome pour l'afficher nous-memes
    function surInstallationDisponible(evenement) {
      evenement.preventDefault()
      setEvenementInstallation(evenement)
    }

    // Installation terminee : on cache le bandeau
    function surInstallationTerminee() {
      setEvenementInstallation(null)
      setInstallee(true)
    }

    window.addEventListener('beforeinstallprompt', surInstallationDisponible)
    window.addEventListener('appinstalled', surInstallationTerminee)

    return () => {
      window.removeEventListener('beforeinstallprompt', surInstallationDisponible)
      window.removeEventListener('appinstalled', surInstallationTerminee)
    }
  }, [])

  async function installer() {
    if (!evenementInstallation) return
    evenementInstallation.prompt()
    await evenementInstallation.userChoice
    setEvenementInstallation(null)
  }

  // Rien a afficher : deja installee, bandeau ferme, ou installation impossible
  if (installee || ferme) return null
  if (!estApple && !evenementInstallation) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-marine/20 bg-white px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_12px_rgba(0,0,0,0.1)]">
      <div className="mx-auto flex max-w-md items-center gap-3">
        <img
          src="/icones/icone-192.png"
          alt=""
          className="h-12 w-12 shrink-0 rounded-xl"
        />
        <div className="flex-1 text-sm">
          <p className="font-semibold text-marine">Installer Petits Poissons</p>
          <p className="text-gray-600">
            {estApple
              ? 'Touchez Partager, puis « Sur l’écran d’accueil ».'
              : 'Ajoutez l’application à votre écran d’accueil.'}
          </p>
        </div>
        {!estApple && (
          <button
            type="button"
            onClick={installer}
            className="shrink-0 rounded-xl bg-marine-clair px-4 py-2 text-sm font-semibold text-white active:opacity-80"
          >
            Installer
          </button>
        )}
        <button
          type="button"
          onClick={() => setFerme(true)}
          aria-label="Fermer"
          className="shrink-0 px-2 text-2xl leading-none text-gray-400"
        >
          ×
        </button>
      </div>
    </div>
  )
}

export default BandeauInstallation