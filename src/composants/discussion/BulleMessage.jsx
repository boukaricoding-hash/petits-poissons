import { useEffect, useState } from 'react'
import { lienPieceJointe } from '../../services/serviceDiscussion'
import { formaterDateHeure } from '../../utilitaires/dates.js'

// Photo du chat : le bucket est prive, on demande un lien temporaire
function PieceJointe({ chemin, capture }) {
  const [etat, setEtat] = useState({ chemin: null, url: null })
  const [ouverte, setOuverte] = useState(false)

  useEffect(() => {
    let annule = false
    lienPieceJointe(chemin).then((url) => {
      if (!annule) setEtat({ chemin, url })
    })
    return () => {
      annule = true
    }
  }, [chemin])

  if (etat.chemin !== chemin) {
    return <div className="h-40 w-52 animate-pulse rounded-xl bg-slate-200/70" aria-hidden="true" />
  }
  if (!etat.url) return <p className="text-xs italic">Image indisponible.</p>

  const description = capture ? 'Capture de paiement' : 'Photo envoyée'

  return (
    <>
      <button type="button" onClick={() => setOuverte(true)} className="block w-full">
        <img
          src={etat.url}
          alt={description}
          loading="lazy"
          className="max-h-64 w-full rounded-xl object-cover"
        />
      </button>
      {ouverte && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-3"
          onClick={() => setOuverte(false)}
          role="dialog"
          aria-label={description}
        >
          <img src={etat.url} alt={description} className="max-h-full max-w-full object-contain" />
        </div>
      )}
    </>
  )
}

// Une bulle de discussion : a droite pour moi, a gauche pour l'autre personne
export default function BulleMessage({ message, estMoi }) {
  const aUnFichier = Boolean(message.fichier_url)
  const capture = message.type === 'capture_paiement'

  return (
    <li className={`flex ${estMoi ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
          estMoi
            ? 'rounded-br-sm bg-[#0b4f6c] text-white'
            : 'rounded-bl-sm bg-white text-slate-800 shadow-sm'
        }`}
      >
        {capture && (
          <p className={`mb-1 text-xs font-semibold ${estMoi ? 'text-white/80' : 'text-[#0b4f6c]'}`}>
            Capture de paiement
          </p>
        )}
        {aUnFichier && <PieceJointe chemin={message.fichier_url} capture={capture} />}
        {message.texte && (
          <p className={`whitespace-pre-wrap break-words ${aUnFichier ? 'mt-1' : ''}`}>
            {message.texte}
          </p>
        )}
        <p className={`mt-1 text-right text-[11px] ${estMoi ? 'text-white/70' : 'text-slate-400'}`}>
          {formaterDateHeure(message.cree_le)}
          {estMoi && message.lu ? ' · Lu' : ''}
        </p>
      </div>
    </li>
  )
}