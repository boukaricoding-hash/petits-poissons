import { useEffect, useState } from 'react'
import { chargerBannieres } from '../services/serviceAccueil'

export function useBannieres() {
  const [bannieres, definirBannieres] = useState([])

  useEffect(() => {
    let annule = false
    chargerBannieres()
      .then((liste) => {
        if (!annule) definirBannieres(liste)
      })
      .catch((e) => console.error(e.message))
    return () => {
      annule = true
    }
  }, [])

  return { bannieres }
}