import { useEffect, useRef } from 'react'
import Bouton from '../commun/Bouton.jsx'
import { IconeRetour } from '../commun/IconesChat.jsx'
import MessageErreur from '../commun/MessageErreur.jsx'
import { useDiscussion } from '../../crochets/useDiscussion.js'
import { useHauteurVisible } from '../../crochets/useHauteurVisible.js'
import BulleMessage from './BulleMessage.jsx'
import ZoneSaisie from './ZoneSaisie.jsx'

// Le chat en plein ecran (client et vendeur). Il couvre les barres de navigation
// et suit la hauteur visible : le clavier ne cache jamais la zone de saisie.
export default function FilDiscussion({
  conversationId,
  clientId,
  moi,
  titre,
  sousTitre = '',
  onRetour,
  entete = null,
  peutEnvoyerCapture = false,
  texteVide = 'Aucun message pour le moment.',
}) {
  const { hauteur, decalage } = useHauteurVisible()
  const {
    messages,
    chargement,
    erreur,
    recharger,
    envoi,
    erreurEnvoi,
    envoyerTexte,
    envoyerImage,
  } = useDiscussion({ conversationId, moi, clientId })
  const zoneMessages = useRef(null)

  // La page ne defile pas derriere le chat
  useEffect(() => {
    const precedent = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = precedent
    }
  }, [])

  // Toujours revenir sur le dernier message
  useEffect(() => {
    const zone = zoneMessages.current
    if (zone) zone.scrollTop = zone.scrollHeight
  }, [messages.length, hauteur])

  return (
    <div
      className="fixed inset-x-0 z-[60] flex flex-col bg-[#f6f1e7]"
      style={{ top: decalage, height: hauteur }}
    >
      <header
        className="shrink-0 bg-[#0b4f6c] text-white"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="mx-auto flex max-w-xl items-center gap-1 px-2">
          <button
            type="button"
            onClick={onRetour}
            aria-label="Retour"
            className="flex size-11 shrink-0 items-center justify-center"
          >
            <IconeRetour />
          </button>
          <div className="min-w-0 flex-1 py-2">
            <p className="truncate font-bold">{titre}</p>
            {sousTitre && <p className="truncate text-xs text-white/80">{sousTitre}</p>}
          </div>
        </div>
      </header>

      {entete}

      <div ref={zoneMessages} className="flex-1 overflow-y-auto px-3 py-3">
        <div className="mx-auto max-w-xl">
          {chargement && <p className="py-6 text-center text-sm text-slate-600">Chargement des messages…</p>}

          {!chargement && erreur && messages.length === 0 && (
            <div className="space-y-3 py-4">
              <MessageErreur>{erreur}</MessageErreur>
              <Bouton onClick={recharger} className="w-full">
                Réessayer
              </Bouton>
            </div>
          )}

          {!chargement && !erreur && messages.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-600">{texteVide}</p>
          )}

          {messages.length > 0 && (
            <ul className="space-y-2">
              {messages.map((message) => (
                <BulleMessage key={message.id} message={message} estMoi={message.auteur_id === moi} />
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-xl shrink-0">
        <ZoneSaisie
          onEnvoyerTexte={envoyerTexte}
          onEnvoyerImage={envoyerImage}
          occupe={envoi}
          peutEnvoyerCapture={peutEnvoyerCapture}
          erreur={erreurEnvoi}
        />
      </div>
    </div>
  )
}