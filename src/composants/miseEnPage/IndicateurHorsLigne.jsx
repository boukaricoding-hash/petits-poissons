import useConnexion from '../../crochets/useConnexion.js'

// Bandeau en haut de l'ecran quand le telephone n'a plus de reseau
function IndicateurHorsLigne() {
  const enLigne = useConnexion()

  if (enLigne) return null

  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-50 bg-amber-500 px-4 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] text-center text-sm font-semibold text-white"
    >
      Vous êtes hors connexion. Certaines fonctions sont indisponibles.
    </div>
  )
}

export default IndicateurHorsLigne