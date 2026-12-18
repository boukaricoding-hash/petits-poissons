import { useCallback, useEffect, useState } from 'react'
import { chargerStatistiques, suivreCommandes } from '../services/serviceCommandesVendeur'

// Delai avant de recharger apres un changement (evite les rechargements en rafale)
const DELAI_RECHARGEMENT = 500

// Chiffres du tableau de bord, tenus a jour en direct
export function useTableauDeBord() {
  const [version, setVersion] = useState(0)
  const [etat, setEtat] = useState({ pret: false, statistiques: null, erreur: '' })

  // Charge les chiffres au depart, puis a chaque changement de version
  useEffect(() => {
    let annule = false
    chargerStatistiques()
      .then((statistiques) => {
        if (!annule) setEtat({ pret: true, statistiques, erreur: '' })
      })
      .catch((e) => {
        // On garde les anciens chiffres s'il y en a : seul le message d'erreur change
        if (!annule) setEtat((precedent) => ({ ...precedent, pret: true, erreur: e.message }))
      })
    return () => {
      annule = true
    }
  }, [version])

  // Temps reel : toute nouvelle commande ou tout changement relance le chargement
  useEffect(() => {
    let minuteur = null
    const arreter = suivreCommandes(() => {
      clearTimeout(minuteur)
      minuteur = setTimeout(() => setVersion((v) => v + 1), DELAI_RECHARGEMENT)
    })
    return () => {
      clearTimeout(minuteur)
      arreter()
    }
  }, [])

  const recharger = useCallback(() => setVersion((v) => v + 1), [])

  return {
    statistiques: etat.statistiques,
    chargement: !etat.pret,
    erreur: etat.erreur,
    recharger,
  }
}