import { useEffect, useState } from 'react'
import { useAuthentification } from './useAuthentification.js'
import { compterMessagesNonLus, suivreConversations } from '../services/serviceDiscussion'

// Delai avant de recharger apres un changement (evite les rechargements en rafale)
const DELAI_RECHARGEMENT = 400

// Nombre de messages non lus : ceux du client connecte, ou tous ceux du vendeur
export function useMessagesNonLus() {
  const { utilisateur, estVendeur } = useAuthentification()
  const idUtilisateur = utilisateur?.id ?? null
  const cle = idUtilisateur ? `${idUtilisateur}:${estVendeur ? 'vendeur' : 'client'}` : null
  const [version, setVersion] = useState(0)
  const [etat, setEtat] = useState({ cle: null, total: 0 })

  useEffect(() => {
    if (!cle) return undefined
    let annule = false
    compterMessagesNonLus({ clientId: estVendeur ? null : idUtilisateur })
      .then((total) => {
        if (!annule) setEtat({ cle, total })
      })
      .catch((e) => console.error('Comptage des messages non lus impossible :', e.message))
    return () => {
      annule = true
    }
  }, [cle, estVendeur, idUtilisateur, version])

  useEffect(() => {
    if (!cle) return undefined
    let minuteur = null
    const arreter = suivreConversations({ clientId: estVendeur ? null : idUtilisateur }, () => {
      clearTimeout(minuteur)
      minuteur = setTimeout(() => setVersion((v) => v + 1), DELAI_RECHARGEMENT)
    })
    return () => {
      clearTimeout(minuteur)
      arreter()
    }
  }, [cle, estVendeur, idUtilisateur])

  return { total: etat.cle === cle ? etat.total : 0 }
}