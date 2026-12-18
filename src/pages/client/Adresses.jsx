import { useCallback, useState } from 'react'
import Bouton from '../../composants/commun/Bouton.jsx'
import Champ from '../../composants/commun/Champ.jsx'
import { CaseACocher, ZoneTexte } from '../../composants/commun/ChampsFormulaire.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import Modale from '../../composants/commun/Modale.jsx'
import { useAuthentification } from '../../crochets/useAuthentification.js'
import { useDonnees } from '../../crochets/useDonnees.js'
import {
  enregistrerAdresse,
  listerAdresses,
  supprimerAdresse,
} from '../../services/serviceAdresses.js'

const VIDE = { libelle: 'Domicile', quartier: '', repere: '', details: '', par_defaut: false }

export default function Adresses() {
  const { utilisateur } = useAuthentification()
  const uid = utilisateur?.id
  const chargeur = useCallback(() => listerAdresses(uid), [uid])
  const { donnees, erreur, chargement, recharger } = useDonnees(chargeur)

  const [edition, setEdition] = useState(null)
  const [valeurs, setValeurs] = useState(VIDE)
  const [message, setMessage] = useState('')
  const [enCours, setEnCours] = useState(false)
  const [aSupprimer, setASupprimer] = useState(null)

  function ouvrir(adresse) {
    setValeurs(
      adresse
        ? {
            libelle: adresse.libelle ?? '',
            quartier: adresse.quartier ?? '',
            repere: adresse.repere ?? '',
            details: adresse.details ?? '',
            par_defaut: Boolean(adresse.par_defaut),
          }
        : { ...VIDE, par_defaut: (donnees ?? []).length === 0 },
    )
    setMessage('')
    setEdition({ adresse })
  }

  function changer(nom, valeur) {
    setValeurs((precedent) => ({ ...precedent, [nom]: valeur }))
  }

  async function enregistrer(e) {
    e.preventDefault()
    if (!valeurs.libelle.trim() || !valeurs.quartier.trim()) {
      setMessage('Le nom de l’adresse et le quartier sont obligatoires.')
      return
    }
    setEnCours(true)
    setMessage('')
    try {
      await enregistrerAdresse(uid, edition.adresse?.id ?? null, {
        libelle: valeurs.libelle.trim(),
        quartier: valeurs.quartier.trim(),
        repere: valeurs.repere.trim() || null,
        details: valeurs.details.trim() || null,
        par_defaut: valeurs.par_defaut,
      })
      setEdition(null)
      recharger()
    } catch (err) {
      setMessage(err.message)
    } finally {
      setEnCours(false)
    }
  }

  async function confirmerSuppression() {
    setEnCours(true)
    setMessage('')
    try {
      await supprimerAdresse(aSupprimer.id)
      setASupprimer(null)
      recharger()
    } catch (err) {
      setMessage(err.message)
    } finally {
      setEnCours(false)
    }
  }

  if (chargement) return <Chargement />

  return (
    <div className="mx-auto max-w-xl px-4 pb-6 pt-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#0b4f6c]">Mes adresses</h1>
        <Bouton onClick={() => ouvrir(null)}>Ajouter</Bouton>
      </div>

      {erreur && <p role="alert" className="mt-3 text-sm text-red-600">{erreur}</p>}
      {donnees && donnees.length === 0 && (
        <p className="mt-4 text-slate-600">Aucune adresse enregistrée pour le moment.</p>
      )}

      <ul className="mt-3 space-y-2">
        {(donnees ?? []).map((a) => (
          <li key={a.id} className="rounded-xl bg-white p-4 shadow-sm">
            <p className="font-semibold text-slate-900">
              {a.libelle}
              {a.par_defaut && (
                <span className="ml-2 rounded-full bg-[#0b4f6c] px-2 py-0.5 text-xs font-bold text-white">
                  Par défaut
                </span>
              )}
            </p>
            <p className="mt-0.5 text-sm text-slate-600">
              {[a.quartier, a.repere, a.details].filter(Boolean).join(' · ')}
            </p>
            <div className="mt-3 flex gap-2">
              <Bouton variante="secondaire" className="flex-1" onClick={() => ouvrir(a)}>
                Modifier
              </Bouton>
              <Bouton
                variante="danger"
                className="flex-1"
                onClick={() => {
                  setMessage('')
                  setASupprimer(a)
                }}
              >
                Supprimer
              </Bouton>
            </div>
          </li>
        ))}
      </ul>

      <Modale
        ouverte={edition !== null}
        onFermer={() => setEdition(null)}
        titre={edition?.adresse ? 'Modifier l’adresse' : 'Nouvelle adresse'}
      >
        <form onSubmit={enregistrer} className="space-y-3">
          <Champ label="Nom de l’adresse (Domicile, Bureau…)" value={valeurs.libelle} onChange={(e) => changer('libelle', e.target.value)} />
          <Champ label="Quartier" value={valeurs.quartier} onChange={(e) => changer('quartier', e.target.value)} />
          <Champ label="Repère (facultatif)" value={valeurs.repere} onChange={(e) => changer('repere', e.target.value)} />
          <ZoneTexte label="Détails pour le livreur (facultatif)" rows={3} value={valeurs.details} onChange={(e) => changer('details', e.target.value)} />
          <CaseACocher checked={valeurs.par_defaut} onChange={(e) => changer('par_defaut', e.target.checked)}>
            Utiliser comme adresse par défaut
          </CaseACocher>
          {message && <p role="alert" className="text-sm text-red-600">{message}</p>}
          <div className="flex gap-3 pt-2">
            <Bouton variante="secondaire" className="flex-1" onClick={() => setEdition(null)}>
              Annuler
            </Bouton>
            <Bouton type="submit" className="flex-1" enChargement={enCours}>
              Enregistrer
            </Bouton>
          </div>
        </form>
      </Modale>

      <Modale ouverte={aSupprimer !== null} onFermer={() => setASupprimer(null)} titre="Supprimer cette adresse ?">
        <p className="text-slate-600">Cette action est définitive.</p>
        {message && <p role="alert" className="mt-2 text-sm text-red-600">{message}</p>}
        <div className="mt-5 flex gap-3">
          <Bouton variante="secondaire" className="flex-1" onClick={() => setASupprimer(null)}>
            Annuler
          </Bouton>
          <Bouton variante="danger" className="flex-1" enChargement={enCours} onClick={confirmerSuppression}>
            Supprimer
          </Bouton>
        </div>
      </Modale>
    </div>
  )
}