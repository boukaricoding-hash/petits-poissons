import { useEffect, useState } from 'react'
import { chargerCategories } from '../services/serviceCategories'

export function useCategories() {
  const [categories, definirCategories] = useState([])
  const [chargement, definirChargement] = useState(true)

  useEffect(() => {
    let annule = false
    chargerCategories()
      .then((liste) => {
        if (!annule) definirCategories(liste)
      })
      .catch((e) => console.error(e.message))
      .finally(() => {
        if (!annule) definirChargement(false)
      })
    return () => {
      annule = true
    }
  }, [])

  return { categories, chargement }
}