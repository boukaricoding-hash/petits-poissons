import { useLocation, useNavigate } from 'react-router-dom'
import { useFavori } from '../../crochets/useFavori'

// Coeur des favoris.
// compact = petit coeur sans fond, pose sur une carte produit (zone tactile de 44 px conservee).
export default function BoutonFavori({ produitId, compact = false }) {
  const { estConnecte, favori, enCours, basculer } = useFavori(produitId)
  const navigate = useNavigate()
  const emplacement = useLocation()

  function cliquer(evenement) {
    // Le bouton est parfois dans un lien (carte produit) : on empeche d'ouvrir la fiche
    evenement.preventDefault()
    evenement.stopPropagation()
    if (!estConnecte) {
      navigate('/connexion', { state: { depuis: emplacement.pathname } })
      return
    }
    basculer()
  }

  const coeur = (
    <svg
      width={compact ? 20 : 24}
      height={compact ? 20 : 24}
      viewBox="0 0 24 24"
      fill={favori ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20.5C5 15.5 3 12 3 8.8A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 9 2.4c0 3.2-2 6.7-9 11.7z" />
    </svg>
  )

  return (
    <button
      type="button"
      onClick={cliquer}
      disabled={enCours}
      aria-label={favori ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      className={
        compact
          ? `-my-3 -mr-2 flex size-11 shrink-0 items-center justify-center ${
              favori ? 'text-favori' : 'text-texte-doux'
            }`
          : `flex size-11 shrink-0 items-center justify-center rounded-full bg-white shadow ${
              favori ? 'text-favori' : 'text-gray-400'
            }`
      }
    >
      {coeur}
    </button>
  )
}