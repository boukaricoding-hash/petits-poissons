import { useCallback, useEffect, useState } from 'react'
import { chargerCommandesVendeur, suivreCommandes } from '../services/serviceCommandesVendeur'

// Delai avant de recharger apres un changement (evite les rechargements en rafale)
const DELAI_RECHARGEMENT = 500

// Liste des commandes du vendeur, tenue a jour en direct
export function useCommandesVendeur({ statut = '', recherche = '' } = {}) {
  const [version, setVersion] = useState(0)
  const [etat, setEtat] = useState({ cleFiltre: null, commandes: [], erreur: '' })
  const cleFiltre = `${statut}|${recherche}`

  useEffect(() => {
    let annule = false
    chargerCommandesVendeur({ statut, recherche })
      .then((commandes) => {
        if (!annule) setEtat({ cleFiltre, commandes, erreur: '' })
      })
      .catch((e) => {
        if (!annule) {
          // Simple rechargement rate : on garde l'ancienne liste affichee
          setEtat((precedent) => ({
            cleFiltre,
            commandes: precedent.cleFiltre === cleFiltre ? precedent.commandes : [],
            erreur: e.message,
          }))
        }
      })
    return () => {
      annule = true
    }
  }, [statut, recherche, cleFiltre, version])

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
    commandes: etat.commandes,
    chargement: etat.cleFiltre !== cleFiltre,
    erreur: etat.erreur,
    recharger,
  }
}