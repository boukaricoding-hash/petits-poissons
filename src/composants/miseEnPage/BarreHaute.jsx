import { Link } from 'react-router-dom'
import { useAuthentification } from '../../crochets/useAuthentification.js'
import BoutonCloche from './BoutonCloche.jsx'

export default function BarreHaute() {
  const { chargement, estConnecte, estVendeur } = useAuthentification()

  return (
    <header
      className="sticky top-0 z-30 bg-[#0b4f6c] text-white"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex h-14 max-w-xl items-center justify-between px-4">
        <Link to="/" className="text-lg font-bold">
          Petits Poissons
        </Link>
        <div className="flex items-center gap-2">
          {!chargement && estVendeur && (
            <Link to="/vendeur" className="rounded-lg bg-white/15 px-2.5 py-1.5 text-sm font-medium">
              Espace vendeur
            </Link>
          )}
          {!chargement && estConnecte && <BoutonCloche vers="/notifications" />}
          {!chargement && !estConnecte && (
            <Link to="/connexion" className="rounded-lg bg-white/15 px-3 py-1.5 text-sm font-medium">
              Connexion
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}