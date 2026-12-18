import { Outlet } from 'react-router-dom'
import BandeauInstallation from './BandeauInstallation.jsx'
import BarreBasse from './BarreBasse.jsx'
import BarreHaute from './BarreHaute.jsx'

export default function MiseEnPageClient() {
  return (
    <div className="min-h-dvh bg-[#f6f1e7] text-slate-800">
      <BarreHaute />
      <main style={{ paddingBottom: 'calc(4rem + env(safe-area-inset-bottom))' }}>
        <Outlet />
      </main>
      <BarreBasse />
      <BandeauInstallation />
    </div>
  )
}