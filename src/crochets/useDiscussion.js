import { useCallback, useEffect, useState } from 'react'
import {
  chargerMessages,
  envoyerFichierMessage,
  envoyerTexteMessage,
  marquerLue,
  suivreMessages,
  televerserPieceJointe,
} from '../services/serviceDiscussion'

// Messages d'une conversation : chargement, temps reel, envoi, lecture.
// moi = identifiant de la personne connectee ; clientId = dossier des photos du chat.
export function useDiscussion({ conversationId, moi, clientId }) {
  const [version, setVersion] = useState(0)
  const [etat, setEtat] = useState({ id: null, messages: [], erreur: '' })
  const [envoi, setEnvoi] = useState(false)
  const [erreurEnvoi, setErreurEnvoi] = useState('')

  // Chargement (et rechargement apres une reconnexion)
  useEffect(() => {
    let annule = false
    chargerMessages(conversationId)
      .then((messages) => {
        if (!annule) setEtat({ id: conversationId, messages, erreur: '' })
      })
      .catch((e) => {
        if (!annule) {
          // Simple rechargement rate : on garde les messages deja affiches
          setEtat((precedent) => ({
            id: conversationId,
            messages: precedent.id === conversationId ? precedent.messages : [],
            erreur: e.message,
          }))
        }
      })
    return () => {
      annule = true
    }
  }, [conversationId, version])

  // Temps reel : nouveaux messages et accuses de lecture
  useEffect(() => {
    let dejaConnecte = false
    return suivreMessages(
      conversationId,
      ({ type, message }) => {
        if (!message?.id) return
        setEtat((precedent) => {
          if (precedent.id !== conversationId) return precedent
          const existe = precedent.messages.some((m) => m.id === message.id)
          if (type === 'INSERT') {
            return existe ? precedent : { ...precedent, messages: [...precedent.messages, message] }
          }
          if (type === 'UPDATE') {
            return {
              ...precedent,
              messages: precedent.messages.map((m) => (m.id === message.id ? { ...m, ...message } : m)),
            }
          }
          return precedent
        })
      },
      (statut) => {
        if (statut !== 'SUBSCRIBED') return
        // Apres une coupure de connexion, on recharge pour ne rien rater
        if (dejaConnecte) setVersion((v) => v + 1)
        dejaConnecte = true
      }
    )
  }, [conversationId])

  const messages = etat.id === conversationId ? etat.messages : []
  const nombreNonLus = messages.filter((m) => m.auteur_id !== moi && !m.lu).length

  // Messages de l'autre personne : marques comme lus des qu'on les voit
  useEffect(() => {
    if (nombreNonLus === 0) return undefined
    const signaler = () => {
      if (document.visibilityState === 'visible') marquerLue(conversationId)
    }
    signaler()
    document.addEventListener('visibilitychange', signaler)
    return () => document.removeEventListener('visibilitychange', signaler)
  }, [nombreNonLus, conversationId])

  const executerEnvoi = useCallback(
    async (travail) => {
      setEnvoi(true)
      setErreurEnvoi('')
      try {
        const message = await travail()
        setEtat((precedent) =>
          precedent.id !== conversationId || precedent.messages.some((m) => m.id === message.id)
            ? precedent
            : { ...precedent, messages: [...precedent.messages, message] }
        )
        return true
      } catch (e) {
        setErreurEnvoi(e.message)
        return false
      } finally {
        setEnvoi(false)
      }
    },
    [conversationId]
  )

  const envoyerTexte = useCallback(
    (texte) =>
      executerEnvoi(() => envoyerTexteMessage({ conversationId, auteurId: moi, texte })),
    [executerEnvoi, conversationId, moi]
  )

  const envoyerImage = useCallback(
    (fichier, estCapture) =>
      executerEnvoi(async () => {
        const chemin = await televerserPieceJointe(clientId, fichier, { capture: estCapture })
        return envoyerFichierMessage({
          conversationId,
          auteurId: moi,
          chemin,
          type: estCapture ? 'capture_paiement' : 'image',
        })
      }),
    [executerEnvoi, conversationId, moi, clientId]
  )

  const recharger = useCallback(() => setVersion((v) => v + 1), [])

  return {
    messages,
    chargement: etat.id !== conversationId,
    erreur: etat.id === conversationId ? etat.erreur : '',
    envoi,
    erreurEnvoi,
    envoyerTexte,
    envoyerImage,
    recharger,
  }
}