import { useLocation, useNavigate } from 'react-router-dom'
import { useFavori } from '../../crochets/useFavori'

export default function BoutonFavori({ produitId }) {
  const { estConnecte, favori, enCours, basculer } = useFavori(produitId)
  const navigate = useNavigate()
  const emplacement = useLocation()

  function cliquer() {
    if (!estConnecte) {
      navigate('/connexion', { state: { depuis: emplacement.pathname } })
      return
    }
    basculer()
  }

  return (
    <button
      type="button"
      onClick={cliquer}
      disabled={enCours}
      aria-label={favori ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-2xl shadow"
    >
      <span className={favori ? 'text-red-500' : 'text-gray-400'}>{favori ? '♥' : '♡'}</span>
    </button>
  )
}
