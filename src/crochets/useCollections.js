import { useEffect, useState } from 'react'
import { chargerCollections } from '../services/serviceAccueil'

export function useCollections() {
  const [collections, definirCollections] = useState([])
  const [chargement, definirChargement] = useState(true)

  useEffect(() => {
    let annule = false
    chargerCollections()
      .then((liste) => {
        if (!annule) definirCollections(liste)
      })
      .catch((e) => console.error(e.message))
      .finally(() => {
        if (!annule) definirChargement(false)
      })
    return () => {
      annule = true
    }
  }, [])

  return { collections, chargement }
}