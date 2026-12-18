import { useCallback, useState } from 'react'
import Chargement from '../commun/Chargement.jsx'
import MessageErreur from '../commun/MessageErreur.jsx'
import { useDonnees } from '../../crochets/useDonnees.js'
import {
  ajouterImage,
  ajouterVideo,
  chargerMedias,
  definirPrincipale,
  FORMATS_VIDEO,
  NOMBRE_MAXIMUM_PHOTOS,
  reordonnerMedias,
  supprimerMedia,
  TAILLE_VIDEO_ALERTE,
  TAILLE_VIDEO_MAX,
  } from '../../services/serviceMediasProduit.js'

const BOUTON_TUILE =
  'min-h-11 flex-1 rounded-lg border border-slate-300 bg-white px-2 text-xs font-medium text-slate-700 disabled:opacity-40'

const mo = (octets) => (octets / (1024 * 1024)).toFixed(1).replace('.', ',')

// Photos et videos d'un produit : envoi, photo principale, ordre, suppression
export default function GestionMedias({ produitId }) {
  const chargeur = useCallback(() => chargerMedias(produitId), [produitId])
  const { donnees, chargement, erreur, recharger } = useDonnees(chargeur)
  const [occupe, setOccupe] = useState(false)
  const [message, setMessage] = useState('')
  const [erreurAction, setErreurAction] = useState('')

  const medias = donnees ?? []
  const nombrePhotos = medias.filter((m) => m.type === 'image').length

  async function executer(travail) {
    setOccupe(true)
    setErreurAction('')
    try {
      await travail()
    } catch (e) {
      setErreurAction(e.message)
    } finally {
      setMessage('')
      setOccupe(false)
      recharger()
    }
  }

  function choisirPhotos(evenement) {
    const fichiers = Array.from(evenement.target.files ?? [])
    evenement.target.value = ''
    if (fichiers.length === 0) return
    if (nombrePhotos + fichiers.length > NOMBRE_MAXIMUM_PHOTOS) {
      setErreurAction(`Maximum ${NOMBRE_MAXIMUM_PHOTOS} photos par produit.`)
      return
    }
    executer(async () => {
      let numero = 0
      for (const fichier of fichiers) {
        numero += 1
        setMessage(`Envoi de la photo ${numero} sur ${fichiers.length}…`)
        await ajouterImage(produitId, fichier)
      }
    })
  }

  function choisirVideo(evenement) {
    const fichier = evenement.target.files?.[0]
    evenement.target.value = ''
    if (!fichier) return
    setErreurAction('')
    if (!FORMATS_VIDEO.includes(fichier.type)) {
      setErreurAction(
        'Format non accepté : utilise une vidéo MP4 (ou WebM). Les vidéos .MOV de l’iPhone doivent être converties avec HandBrake.'
      )
      return
    }
    if (fichier.size > TAILLE_VIDEO_MAX) {
      setErreurAction(
        `Cette vidéo pèse ${mo(fichier.size)} Mo : maximum ${mo(TAILLE_VIDEO_MAX)} Mo. Compresse-la avec HandBrake (objectif : moins de 4 Mo).`
      )
      return
    }
    if (
      fichier.size > TAILLE_VIDEO_ALERTE &&
      !window.confirm(
        `Cette vidéo pèse ${mo(fichier.size)} Mo. Au-dessus de 5 Mo, elle consomme vite les données de tes clients et ton quota. Envoyer quand même ?`
      )
    ) {
      return
    }
    executer(async () => {
      setMessage('Envoi de la vidéo…')
      await ajouterVideo(produitId, fichier)
    })
  }

  function deplacer(index, delta) {
    const ids = medias.map((m) => m.id)
    const cible = index + delta
    if (cible < 0 || cible >= ids.length) return
    ;[ids[index], ids[cible]] = [ids[cible], ids[index]]
    executer(() => reordonnerMedias(ids))
  }

  function retirer(media) {
    if (!window.confirm('Supprimer définitivement ce fichier ?')) return
    executer(() => supprimerMedia(produitId, media))
  }

  const classeEnvoi = `flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-[#0b4f6c] bg-white px-3 text-center text-sm font-semibold text-[#0b4f6c] ${
    occupe ? 'pointer-events-none opacity-50' : ''
  }`

  return (
    <section className="rounded-xl bg-white p-4">
      <h2 className="font-bold text-[#0b4f6c]">Photos et vidéos</h2>
      <p className="mt-1 text-xs text-slate-500">
        Les photos sont réduites automatiquement (environ 200 Ko). Vidéos : MP4, 10 à 15 secondes,
        idéalement moins de 4 Mo. La photo « principale » s’affiche en premier.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className={classeEnvoi}>
          Ajouter des photos
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={choisirPhotos}
            disabled={occupe}
          />
        </label>
        <label className={classeEnvoi}>
          Ajouter une vidéo
          <input
            type="file"
            accept="video/*"
            className="sr-only"
            onChange={choisirVideo}
            disabled={occupe}
          />
        </label>
      </div>

      {message && (
        <p role="status" className="mt-3 text-sm font-medium text-[#0b4f6c]">
          {message}
        </p>
      )}
      <div className="mt-3 empty:hidden">
        <MessageErreur>{erreurAction || erreur}</MessageErreur>
      </div>

      {chargement && <Chargement message="Chargement des fichiers…" />}

      {!chargement && medias.length === 0 && (
        <p className="mt-4 text-center text-sm text-slate-600">Aucune photo pour le moment.</p>
      )}

      {medias.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3">
          {medias.map((m, i) => (
            <li key={m.id} className="rounded-xl border border-slate-200 p-2">
              <div className="relative aspect-square overflow-hidden rounded-lg bg-slate-800">
                {m.type === 'image' ? (
                  <img
                    src={m.miniature_url || m.url}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-sm font-semibold text-white">
                    ▶ Vidéo
                  </span>
                )}
                {m.principale && (
                  <span className="absolute left-1 top-1 rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
                    Principale
                  </span>
                )}
              </div>
              <div className="mt-2 flex gap-1">
                <button
                  type="button"
                  className={BOUTON_TUILE}
                  disabled={occupe || i === 0}
                  onClick={() => deplacer(i, -1)}
                  aria-label="Déplacer avant"
                >
                  ←
                </button>
                <button
                  type="button"
                  className={BOUTON_TUILE}
                  disabled={occupe || i === medias.length - 1}
                  onClick={() => deplacer(i, 1)}
                  aria-label="Déplacer après"
                >
                  →
                </button>
              </div>
              <div className="mt-1 flex gap-1">
                {m.type === 'image' && !m.principale && (
                  <button
                    type="button"
                    className={BOUTON_TUILE}
                    disabled={occupe}
                    onClick={() => executer(() => definirPrincipale(produitId, m.id))}
                  >
                    ★ Principale
                  </button>
                )}
                <button
                  type="button"
                  className={`${BOUTON_TUILE} !border-red-300 !text-red-600`}
                  disabled={occupe}
                  onClick={() => retirer(m)}
                >
                  Supprimer
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}