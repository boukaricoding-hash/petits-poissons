import { useCallback, useEffect, useState } from 'react'

// Charge des donnees, et les recharge a chaque appel de recharger().
// `chargeur` doit etre une fonction stable : declaree hors du composant,
// ou enveloppee dans useCallback.
// Pendant un rechargement, les anciennes donnees restent affichees.
// `numero` change a chaque chargement termine (utile comme "key" React).
export function useDonnees(chargeur) {
  const [version, setVersion] = useState(0)
  const [etat, setEtat] = useState({ chargeur: null, version: 0, donnees: null, erreur: '' })

  useEffect(() => {
    let annule = false
    chargeur()
      .then((donnees) => {
        if (!annule) setEtat({ chargeur, version, donnees, erreur: '' })
      })
      .catch((e) => {
        if (!annule) {
          setEtat((precedent) => ({
            chargeur,
            version,
            donnees: precedent.chargeur === chargeur ? precedent.donnees : null,
            erreur: e.message,
          }))
        }
      })
    return () => {
      annule = true
    }
  }, [chargeur, version])

  const recharger = useCallback(() => setVersion((v) => v + 1), [])
  const courant = etat.chargeur === chargeur

  return {
    donnees: courant ? etat.donnees : null,
    erreur: courant ? etat.erreur : '',
    chargement: !courant,
    numero: etat.version,
    recharger,
  }
}