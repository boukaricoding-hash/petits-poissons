import { useCallback, useEffect, useState } from 'react'
import {
  annulerCommande,
  changerStatut,
  chargerDetailCommandeVendeur,
  confirmerPaiement,
  suivreCommandes,
} from '../services/serviceCommandesVendeur'

// Delai avant de recharger apres un changement (evite les rechargements en rafale)
const DELAI_RECHARGEMENT = 500

// Detail d'une commande + actions du vendeur, tenus a jour en direct
export function useDetailCommandeVendeur(id) {
  const [version, setVersion] = useState(0)
  const [etat, setEtat] = useState({ id: null, commande: null, erreur: '' })
  const [actionEnCours, setActionEnCours] = useState(false)
  const [erreurAction, setErreurAction] = useState('')

  useEffect(() => {
    let annule = false
    chargerDetailCommandeVendeur(id)
      .then((commande) => {
        if (!annule) setEtat({ id, commande, erreur: '' })
      })
      .catch((e) => {
        if (!annule) {
          // Simple rechargement rate : on garde l'ancienne commande affichee
          setEtat((precedent) =>
            precedent.id === id && precedent.commande
              ? precedent
              : { id, commande: null, erreur: e.message }
          )
        }
      })
    return () => {
      annule = true
    }
  }, [id, version])

  // Temps reel : on recharge quand CETTE commande change
  useEffect(() => {
    let minuteur = null
    const arreter = suivreCommandes(({ commande }) => {
      if (commande?.id !== id) return
      clearTimeout(minuteur)
      minuteur = setTimeout(() => setVersion((v) => v + 1), DELAI_RECHARGEMENT)
    })
    return () => {
      clearTimeout(minuteur)
      arreter()
    }
  }, [id])

  // Lance une action, recharge la commande, renvoie le resultat (ou null si erreur)
  const executer = useCallback(async (action) => {
    setActionEnCours(true)
    setErreurAction('')
    try {
      const resultat = await action()
      setVersion((v) => v + 1)
      return resultat
    } catch (e) {
      setErreurAction(e.message)
      return null
    } finally {
      setActionEnCours(false)
    }
  }, [])

  const confirmer = useCallback(
    (reference) => executer(() => confirmerPaiement(id, reference)),
    [executer, id]
  )
  const avancer = useCallback(
    (statutCible) => executer(() => changerStatut(id, statutCible)),
    [executer, id]
  )
  const annuler = useCallback(
    (motif, remettreEnStock) => executer(() => annulerCommande(id, motif, remettreEnStock)),
    [executer, id]
  )
  const effacerErreur = useCallback(() => setErreurAction(''), [])

  return {
    commande: etat.id === id ? etat.commande : null,
    chargement: etat.id !== id,
    erreur: etat.id === id ? etat.erreur : '',
    actionEnCours,
    erreurAction,
    effacerErreur,
    confirmer,
    avancer,
    annuler,
  }
}