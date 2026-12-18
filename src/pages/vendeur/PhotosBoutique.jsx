import { useState } from 'react'
import Champ from '../../composants/commun/Champ.jsx'
import { Selection } from '../../composants/commun/ChampsFormulaire.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import { useDonnees } from '../../crochets/useDonnees.js'
import {
  ajouterPhotoBoutique,
  listerToutesMediasBoutique,
  SECTIONS_BOUTIQUE,
  supprimerPhotoBoutique,
} from '../../services/serviceMediasBoutique.js'

export default function PhotosBoutique() {
  const { donnees, erreur, chargement, recharger } = useDonnees(listerToutesMediasBoutique)
  const [section, setSection] = useState('vendeur')
  const [legende, setLegende] = useState('')
  const [occupe, setOccupe] = useState(false)
  const [message, setMessage] = useState('')
  const [erreurAction, setErreurAction] = useState('')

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
    executer(async () => {
      let numero = 0
      for (const fichier of fichiers) {
        numero += 1
        setMessage(`Envoi de la photo ${numero} sur ${fichiers.length}…`)
        await ajouterPhotoBoutique(fichier, section, legende.trim())
      }
      setLegende('')
    })
  }

  function retirer(media) {
    if (!window.confirm('Supprimer définitivement cette photo ?')) return
    executer(() => supprimerPhotoBoutique(media))
  }

  if (chargement) return <Chargement />

  const medias = donnees ?? []

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 pb-6 pt-4">
      <h1 className="text-xl font-bold text-[#0b4f6c]">Photos de la boutique</h1>
      <p className="text-sm text-slate-600">
        Ces photos s’affichent sur la page « À propos », dans « En images ». Une vraie photo de
        toi, de ton étal et du marché rassure les clients. Elles sont réduites automatiquement.
      </p>

      <section className="space-y-3 rounded-xl bg-white p-4">
        <Selection label="Que montre la photo ?" value={section} onChange={(e) => setSection(e.target.value)}>
          {SECTIONS_BOUTIQUE.map((s) => (
            <option key={s.valeur} value={s.valeur}>
              {s.libelle}
            </option>
          ))}
        </Selection>
        <Champ label="Légende (facultatif)" value={legende} onChange={(e) => setLegende(e.target.value)} />
        <label
          className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-[#0b4f6c] bg-white px-3 text-center text-sm font-semibold text-[#0b4f6c] ${
            occupe ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          Ajouter des photos
          <input type="file" accept="image/*" multiple className="sr-only" onChange={choisirPhotos} disabled={occupe} />
        </label>
        {message && <p role="status" className="text-sm font-medium text-[#0b4f6c]">{message}</p>}
        <div className="empty:hidden">
          <MessageErreur>{erreurAction || erreur}</MessageErreur>
        </div>
      </section>

      {medias.length === 0 ? (
        <p className="text-center text-sm text-slate-600">Aucune photo pour le moment.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3">
          {medias.map((m) => (
            <li key={m.id} className="rounded-xl bg-white p-2 shadow-sm">
              <img
                src={m.miniature_url || m.url}
                alt={m.legende ?? ''}
                loading="lazy"
                className="aspect-square w-full rounded-lg object-cover"
              />
              <p className="mt-1 text-xs font-medium text-slate-700">
                {SECTIONS_BOUTIQUE.find((s) => s.valeur === m.section)?.libelle ?? m.section}
              </p>
              {m.legende && <p className="text-xs text-slate-500">{m.legende}</p>}
              <button
                type="button"
                disabled={occupe}
                onClick={() => retirer(m)}
                className="mt-2 min-h-11 w-full rounded-lg border border-red-300 bg-white text-xs font-medium text-red-600 disabled:opacity-40"
              >
                Supprimer
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}