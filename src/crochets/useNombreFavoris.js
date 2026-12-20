import { useEffect, useState } from 'react'
import { useAuthentification } from './useAuthentification.js'
import { compterFavoris, EVENEMENT_FAVORIS } from '../services/serviceFavoris'

// Nombre de favoris du client connecte, mis a jour des qu'il en ajoute ou en retire un
export function useNombreFavoris() {
  const { utilisateur } = useAuthentification()
  const idUtilisateur = utilisateur?.id ?? null
  const [etat, setEtat] = useState({ id: null, total: 0 })

  useEffect(() => {
    if (!idUtilisateur) return undefined
    let annule = false

    function recharger() {
      compterFavoris(idUtilisateur).then((total) => {
        if (!annule) setEtat({ id: idUtilisateur, total })
      })
    }

    recharger()
    window.addEventListener(EVENEMENT_FAVORIS, recharger)
    return () => {
      annule = true
      window.removeEventListener(EVENEMENT_FAVORIS, recharger)
    }
  }, [idUtilisateur])

  return etat.id === idUtilisateur ? etat.total : 0
}