import { Link, Outlet } from 'react-router-dom'
import { useAuthentification } from '../../crochets/useAuthentification.js'
import AlerteNouvelleCommande from './AlerteNouvelleCommande.jsx'
import BoutonCloche from './BoutonCloche.jsx'
import MenuVendeur from './MenuVendeur.jsx'

export default function MiseEnPageVendeur() {
  const { deconnecter } = useAuthentification()

  return (
    <div className="min-h-dvh bg-[#f6f1e7] text-slate-800">
      <header
        className="sticky top-0 z-30 bg-[#0b4f6c] text-white"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="mx-auto flex h-14 max-w-xl items-center justify-between gap-2 px-4">
          <span className="text-lg font-bold">Vendeur</span>
          <div className="flex items-center gap-2">
            <Link to="/" className="rounded-lg bg-white/15 px-2.5 py-1.5 text-sm font-medium">
              Boutique
            </Link>
            <BoutonCloche vers="/vendeur/notifications" />
            <button
              type="button"
              onClick={deconnecter}
              className="rounded-lg bg-white/15 px-2.5 py-1.5 text-sm font-medium"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      {/* Alerte visuelle a chaque nouvelle commande */}
      <AlerteNouvelleCommande />

      <main style={{ paddingBottom: 'calc(4rem + env(safe-area-inset-bottom))' }}>
        <Outlet />
      </main>
      <MenuVendeur />
    </div>
  )
}