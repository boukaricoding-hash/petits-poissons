import { useEffect, useState } from 'react'
import { chargerProduits } from '../services/serviceProduits'

// Charge les produits une fois, et indique : chargement, erreur ou liste prete.
// Le nom commence par "use" : c'est une obligation de React pour les crochets.
export function useProduits() {
  const [produits, definirProduits] = useState([])
  const [chargement, definirChargement] = useState(true)
  const [erreur, definirErreur] = useState(null)

  useEffect(() => {
    let annule = false

    chargerProduits()
      .then((liste) => {
        if (!annule) definirProduits(liste)
      })
      .catch((e) => {
        if (!annule) definirErreur(e.message)
      })
      .finally(() => {
        if (!annule) definirChargement(false)
      })

    return () => {
      annule = true
    }
  }, [])

  return { produits, chargement, erreur }
}