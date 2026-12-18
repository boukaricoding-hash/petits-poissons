import { useEffect, useState } from 'react'
import { chargerAvis } from '../services/serviceAvis'

export function useAvis(idProduit) {
  const [etat, setEtat] = useState({ liste: [], chargement: true })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let annule = false
    chargerAvis(idProduit)
      .then((liste) => {
        if (!annule) setEtat({ liste, chargement: false })
      })
      .catch((e) => {
        console.error(e.message)
        if (!annule) setEtat({ liste: [], chargement: false })
      })
    return () => {
      annule = true
    }
  }, [idProduit, version])

  return {
    avis: etat.liste,
    chargement: etat.chargement,
    recharger: () => setVersion((v) => v + 1),
  }
}
