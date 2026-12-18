import { useEffect, useState } from 'react'
import { useAuthentification } from './useAuthentification.js'
import { ajouterFavori, lireFavori, retirerFavori } from '../services/serviceFavoris'

export function useFavori(idProduit) {
  const { utilisateur } = useAuthentification()
  const idUtilisateur = utilisateur?.id ?? null
  const cle = idUtilisateur ? `${idUtilisateur}:${idProduit}` : null
  const [etat, setEtat] = useState({ cle: null, favori: false })
  const [enCours, setEnCours] = useState(false)

  useEffect(() => {
    if (!idUtilisateur) return undefined
    let annule = false
    lireFavori(idUtilisateur, idProduit).then((favori) => {
      if (!annule) setEtat({ cle: `${idUtilisateur}:${idProduit}`, favori })
    })
    return () => {
      annule = true
    }
  }, [idUtilisateur, idProduit])

  const favori = cle !== null && etat.cle === cle && etat.favori

  async function basculer() {
    if (!idUtilisateur || enCours) return
    setEnCours(true)
    try {
      if (favori) await retirerFavori(idUtilisateur, idProduit)
      else await ajouterFavori(idUtilisateur, idProduit)
      setEtat({ cle, favori: !favori })
    } catch (e) {
      console.error('Favori impossible :', e.message)
    } finally {
      setEnCours(false)
    }
  }

  return { estConnecte: Boolean(idUtilisateur), favori, enCours, basculer }
}
