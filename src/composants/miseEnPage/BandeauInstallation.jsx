import { useState } from 'react'
import { Link } from 'react-router-dom'
import useInstallation from '../../crochets/useInstallation.js'

// Bandeau fixe en bas de l'ecran : reste visible tant que l'application n'est pas installee
function BandeauInstallation() {
  const { peutInstaller, installee, estApple, installer } = useInstallation()
  const [ferme, setFerme] = useState(false)

  // Rien a afficher : deja installee, bandeau ferme, ou installation impossible
  if (installee || ferme) return null
  if (!estApple && !peutInstaller) return null

  return (
    <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-marine/20 bg-white px-4 py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.1)]">
      <div className="mx-auto flex max-w-md items-center gap-3">
        <img
          src="/icones/icone-192.png"
          alt=""
          className="h-12 w-12 shrink-0 rounded-xl"
        />
        <div className="flex-1 text-sm">
          <p className="font-semibold text-marine">Installer Petits Poissons</p>
          {estApple ? (
            <p className="text-gray-600">
              Touchez Partager, puis « Sur l’écran d’accueil ».{' '}
              <Link to="/installation" className="font-semibold text-marine-clair underline">
                Voir comment faire
              </Link>
            </p>
          ) : (
            <p className="text-gray-600">Ajoutez l’application à votre écran d’accueil.</p>
          )}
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