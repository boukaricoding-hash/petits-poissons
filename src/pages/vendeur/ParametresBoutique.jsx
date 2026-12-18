import { useState } from 'react'
import { Link } from 'react-router-dom'
import Bouton from '../../composants/commun/Bouton.jsx'
import Champ from '../../composants/commun/Champ.jsx'
import { ZoneTexte } from '../../composants/commun/ChampsFormulaire.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import { useDonnees } from '../../crochets/useDonnees.js'
import {
  enregistrerParametresBoutique,
  lireParametresBoutique,
} from '../../services/serviceBoutique.js'

const CHAMPS_TEXTE = [
  { nom: 'presentation', label: 'Qui je suis (en haut de la page À propos)', lignes: 6 },
  { nom: 'histoire', label: 'Pourquoi me faire confiance', lignes: 6 },
  { nom: 'conditions_paiement', label: 'Mes engagements sur l’argent des clients (une ligne par engagement)', lignes: 6 },
  { nom: 'conditions_livraison', label: 'Livraison (texte résumé)', lignes: 4 },
  { nom: 'zones_livrees', label: 'Zones livrées', lignes: 2 },
  { nom: 'horaires', label: 'Horaires', lignes: 2 },
]

function Formulaire({ initial }) {
  const [valeurs, setValeurs] = useState(() => ({
    nom: initial?.nom ?? '',
    ...Object.fromEntries(CHAMPS_TEXTE.map((c) => [c.nom, initial?.[c.nom] ?? ''])),
  }))
  const [message, setMessage] = useState({ type: '', texte: '' })
  const [enCours, setEnCours] = useState(false)

  function changer(nom, valeur) {
    setMessage({ type: '', texte: '' })
    setValeurs((precedent) => ({ ...precedent, [nom]: valeur }))
  }

  async function enregistrer(e) {
    e.preventDefault()
    if (!valeurs.nom.trim()) {
      setMessage({ type: 'erreur', texte: 'Le nom de la boutique est obligatoire.' })
      return
    }
    const donnees = { nom: valeurs.nom.trim() }
    for (const c of CHAMPS_TEXTE) donnees[c.nom] = valeurs[c.nom].trim() || null

    setEnCours(true)
    try {
      await enregistrerParametresBoutique(donnees)
      setMessage({ type: 'ok', texte: 'Modifications enregistrées.' })
    } catch (err) {
      setMessage({ type: 'erreur', texte: err.message })
    } finally {
      setEnCours(false)
    }
  }

  return (
    <form onSubmit={enregistrer} className="mt-4 space-y-4">
      <Champ label="Nom de la boutique" value={valeurs.nom} onChange={(e) => changer('nom', e.target.value)} />
      {CHAMPS_TEXTE.map((c) => (
        <ZoneTexte
          key={c.nom}
          label={c.label}
          rows={c.lignes}
          value={valeurs[c.nom]}
          onChange={(e) => changer(c.nom, e.target.value)}
        />
      ))}
      {message.texte && (
        <p role="alert" className={`text-sm ${message.type === 'ok' ? 'text-green-700' : 'text-red-600'}`}>
          {message.texte}
        </p>
      )}
      <Bouton type="submit" className="w-full" enChargement={enCours}>
        Enregistrer
      </Bouton>
      <Link
        to="/apropos"
        className="flex min-h-12 items-center justify-center rounded-xl border border-[#0b4f6c] bg-white font-semibold text-[#0b4f6c]"
      >
        Voir la page À propos
      </Link>
    </form>
  )
}

export default function ParametresBoutique() {
  const { donnees, erreur, chargement } = useDonnees(lireParametresBoutique)
  if (chargement) return <Chargement />

  return (
    <div className="mx-auto max-w-xl px-4 pb-6 pt-4">
      <h1 className="text-xl font-bold text-[#0b4f6c]">Ma boutique</h1>
      <p className="mt-1 text-sm text-slate-600">
        Ces textes sont affichés aux clients sur la page « À propos ».
      </p>
      {erreur && <p role="alert" className="mt-3 text-sm text-red-600">{erreur}</p>}
      <Formulaire initial={donnees} />
    </div>
  )
}