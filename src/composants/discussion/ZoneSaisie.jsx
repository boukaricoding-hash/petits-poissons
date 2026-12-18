import { useRef, useState } from 'react'
import { LONGUEUR_MAXIMALE_MESSAGE } from '../../services/serviceDiscussion'
import { IconeEnvoyer, IconeTrombone } from '../commun/IconesChat.jsx'

const CHOIX =
  'flex min-h-11 cursor-pointer items-center rounded-xl px-3 text-sm font-medium text-slate-800 active:bg-slate-100'

// Zone d'ecriture du chat : texte, photo, et (client) capture de paiement
export default function ZoneSaisie({
  onEnvoyerTexte,
  onEnvoyerImage,
  occupe,
  peutEnvoyerCapture,
  erreur,
}) {
  const [texte, setTexte] = useState('')
  const [menuOuvert, setMenuOuvert] = useState(false)
  const champ = useRef(null)

  async function envoyer(evenement) {
    evenement.preventDefault()
    const propre = texte.trim()
    if (!propre || occupe) return
    const reussi = await onEnvoyerTexte(propre)
    if (reussi) {
      setTexte('')
      if (champ.current) champ.current.style.height = 'auto'
    }
  }

  function ecrire(evenement) {
    setTexte(evenement.target.value)
    evenement.target.style.height = 'auto'
    evenement.target.style.height = `${Math.min(evenement.target.scrollHeight, 120)}px`
  }

  async function choisir(estCapture, evenement) {
    const fichier = evenement.target.files?.[0]
    evenement.target.value = ''
    setMenuOuvert(false)
    if (fichier) await onEnvoyerImage(fichier, estCapture)
  }

  return (
    <div
      className="shrink-0 border-t border-slate-200 bg-white px-3 pt-2"
      style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom))' }}
    >
      {erreur && (
        <p role="alert" className="mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {erreur}
        </p>
      )}
      {occupe && (
        <p role="status" className="mb-2 text-xs font-medium text-[#0b4f6c]">
          Envoi en cours…
        </p>
      )}

      {menuOuvert && (
        <div className="mb-2 rounded-xl border border-slate-200 bg-white p-1 shadow">
          <label className={CHOIX}>
            Envoyer une photo
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => choisir(false, e)}
            />
          </label>
          {peutEnvoyerCapture && (
            <label className={CHOIX}>
              Envoyer une capture de paiement
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => choisir(true, e)}
              />
            </label>
          )}
        </div>
      )}

      <form onSubmit={envoyer} className="flex items-end gap-2">
        <button
          type="button"
          onClick={() => setMenuOuvert((ouvert) => !ouvert)}
          disabled={occupe}
          aria-label="Joindre une photo"
          aria-expanded={menuOuvert}
          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-slate-300 text-[#0b4f6c] disabled:opacity-40"
        >
          <IconeTrombone />
        </button>
        <textarea
          ref={champ}
          value={texte}
          onChange={ecrire}
          rows={1}
          maxLength={LONGUEUR_MAXIMALE_MESSAGE}
          placeholder="Votre message…"
          aria-label="Votre message"
          className="max-h-[120px] min-h-12 flex-1 resize-none rounded-2xl border border-slate-300 bg-white px-4 py-3 text-base outline-none focus:border-[#0b4f6c] focus:ring-2 focus:ring-[#0b4f6c]/30"
        />
        <button
          type="submit"
          disabled={occupe || !texte.trim()}
          aria-label="Envoyer"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#0b4f6c] text-white disabled:opacity-40"
        >
          <IconeEnvoyer />
        </button>
      </form>
    </div>
  )
}