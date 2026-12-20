import { Outlet, useLocation } from 'react-router-dom'
import BandeauInstallation from './BandeauInstallation.jsx'
import BarreBasse from './BarreBasse.jsx'
import BarreHaute from './BarreHaute.jsx'

export default function MiseEnPageClient() {
  const emplacement = useLocation()
  const surFicheProduit = emplacement.pathname.startsWith('/produit/')
  return (
    <div className="min-h-dvh bg-fond-page text-texte">
      <BarreHaute />
      {/* Marge du bas : la barre flottante fait 64 px + 12 px de decalage */}
      <main style={{ paddingBottom: 'calc(6rem + env(safe-area-inset-bottom))' }}>
        <Outlet />
      </main>
      <BarreBasse />
      {!surFicheProduit && <BandeauInstallation />}
    </div>
  )
}