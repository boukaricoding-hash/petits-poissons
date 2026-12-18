import { Navigate, useParams } from 'react-router-dom'
import GestionSimple from '../../composants/vendeur/GestionSimple.jsx'
import { TABLES_SIMPLES } from '../../configuration/tablesSimples.js'

// /vendeur/gestion/liste/fournisseurs, /achats, /depenses, /faq, /pages_legales
export default function PageSimple() {
  const { nom } = useParams()
  const config = TABLES_SIMPLES[nom]
  if (!config) return <Navigate to="/vendeur/gestion" replace />
  return <GestionSimple key={nom} config={config} />
}