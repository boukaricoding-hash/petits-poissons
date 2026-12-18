import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthentification } from '../../crochets/useAuthentification.js'
import Chargement from '../commun/Chargement.jsx'

// Attention : ceci ne fait que guider l'affichage. La vraie protection
// des données, ce sont les règles d'accès (RLS) de Supabase.
export default function RouteProtegee({ role }) {
  const { chargement, estConnecte, estVendeur } = useAuthentification()
  const emplacement = useLocation()

  if (chargement) return <Chargement pleinEcran />
  if (!estConnecte) {
    return <Navigate to="/connexion" replace state={{ depuis: emplacement.pathname }} />
  }
  if (role === 'vendeur' && !estVendeur) return <Navigate to="/" replace />
  return <Outlet />
}