import { useEffect, useState } from 'react'
import { chargerProduit } from '../services/serviceFicheProduit'

export function useProduit(id) {
  const [etat, setEtat] = useState({ produit: null, chargement: true, erreur: null })

  useEffect(() => {
    let annule = false
    chargerProduit(id)
      .then((produit) => {
        if (!annule) setEtat({ produit, chargement: false, erreur: null })
      })
      .catch((e) => {
        if (!annule) setEtat({ produit: null, chargement: false, erreur: e.message })
      })
    return () => {
      annule = true
    }
  }, [id])

  return etat
}
