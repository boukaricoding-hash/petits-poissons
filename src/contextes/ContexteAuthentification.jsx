import { useEffect, useState } from 'react'
import { clientSupabase } from '../services/clientSupabase.js'
import { ContexteAuth } from './contexteAuth.js'
import {
  chargerProfil,
  connecterClient,
  deconnecterUtilisateur,
  inscrireClient,
} from '../services/serviceAuthentification.js'

export default function FournisseurAuthentification({ children }) {
  const [etatSession, setEtatSession] = useState({ prete: false, session: null })
  // Profil memorise avec l'id du compte auquel il appartient : { id, donnees }
  const [profilCharge, setProfilCharge] = useState(null)

  // Suit la session (connexion, deconnexion, renouvellement automatique)
  useEffect(() => {
    const { data } = clientSupabase.auth.onAuthStateChange((_evenement, session) => {
      setEtatSession({ prete: true, session })
      if (!session) setProfilCharge(null)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const { prete, session } = etatSession
  const idUtilisateur = session?.user?.id ?? null

  // Charge le profil (nom, role...) quand un compte est connecte
  useEffect(() => {
    if (!idUtilisateur) return undefined
    let annule = false
    chargerProfil(idUtilisateur).then((donnees) => {
      if (!annule) setProfilCharge({ id: idUtilisateur, donnees })
    })
    return () => {
      annule = true
    }
  }, [idUtilisateur])

  const profilAJour = profilCharge?.id === idUtilisateur
  const profil = profilAJour ? profilCharge.donnees : null

  const valeur = {
    session,
    utilisateur: session?.user ?? null,
    profil,
    chargement: !prete || (Boolean(idUtilisateur) && !profilAJour),
    estConnecte: Boolean(session),
    estVendeur: profil?.role === 'vendeur',
    inscrire: inscrireClient,
    connecter: connecterClient,
    deconnecter: deconnecterUtilisateur,
  }

  return <ContexteAuth.Provider value={valeur}>{children}</ContexteAuth.Provider>
}