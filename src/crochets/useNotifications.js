import { useCallback, useEffect, useState } from 'react'
import { useAuthentification } from './useAuthentification.js'
import {
  chargerNotifications,
  marquerNotificationLue,
  marquerToutesLues,
  suivreNotifications,
} from '../services/serviceNotifications'

// Delai avant de recharger apres un changement (evite les rechargements en rafale)
const DELAI_RECHARGEMENT = 300

// Notifications de la personne connectee (la cloche), tenues a jour en direct
export function useNotifications() {
  const { utilisateur } = useAuthentification()
  const idUtilisateur = utilisateur?.id ?? null
  const [version, setVersion] = useState(0)
  const [etat, setEtat] = useState({ id: null, liste: [], erreur: '' })

  useEffect(() => {
    if (!idUtilisateur) return undefined
    let annule = false
    chargerNotifications(idUtilisateur)
      .then((liste) => {
        if (!annule) setEtat({ id: idUtilisateur, liste, erreur: '' })
      })
      .catch((e) => {
        if (!annule) {
          setEtat((precedent) => ({
            id: idUtilisateur,
            liste: precedent.id === idUtilisateur ? precedent.liste : [],
            erreur: e.message,
          }))
        }
      })
    return () => {
      annule = true
    }
  }, [idUtilisateur, version])

  useEffect(() => {
    if (!idUtilisateur) return undefined
    let minuteur = null
    const arreter = suivreNotifications(idUtilisateur, () => {
      clearTimeout(minuteur)
      minuteur = setTimeout(() => setVersion((v) => v + 1), DELAI_RECHARGEMENT)
    })
    return () => {
      clearTimeout(minuteur)
      arreter()
    }
  }, [idUtilisateur])

  const marquerLue = useCallback(async (id) => {
    try {
      await marquerNotificationLue(id)
      setVersion((v) => v + 1)
    } catch (e) {
      console.error('Notification non marquee comme lue :', e.message)
    }
  }, [])

  const toutMarquerLu = useCallback(async () => {
    if (!idUtilisateur) return
    try {
      await marquerToutesLues(idUtilisateur)
      setVersion((v) => v + 1)
    } catch (e) {
      console.error('Notifications non marquees comme lues :', e.message)
    }
  }, [idUtilisateur])

  const pret = etat.id === idUtilisateur
  const notifications = pret ? etat.liste : []

  return {
    notifications,
    nonLues: notifications.filter((n) => !n.lue).length,
    chargement: Boolean(idUtilisateur) && !pret,
    erreur: pret ? etat.erreur : '',
    marquerLue,
    toutMarquerLu,
  }
}