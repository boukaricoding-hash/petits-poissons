import { Navigate, useParams } from 'react-router-dom'
import GestionListe from '../../composants/vendeur/GestionListe.jsx'
import { REFERENTIELS } from '../../configuration/referentiels.js'

// /vendeur/gestion/categories, /etiquettes, /collections, /zones, /creneaux, /bannieres
export default function PageReferentiel() {
  const { nom } = useParams()
  const config = REFERENTIELS[nom]
  if (!config) return <Navigate to="/vendeur/gestion" replace />
  return <GestionListe key={nom} config={config} />
}