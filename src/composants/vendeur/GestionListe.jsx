import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import Bouton from '../commun/Bouton.jsx'
import Champ from '../commun/Champ.jsx'
import { CaseACocher, Selection, ZoneTexte } from '../commun/ChampsFormulaire.jsx'
import Chargement from '../commun/Chargement.jsx'
import MessageErreur from '../commun/MessageErreur.jsx'
import Modale from '../commun/Modale.jsx'
import { useDonnees } from '../../crochets/useDonnees.js'
import {
  enregistrerReferentiel,
  listerReferentiel,
  supprimerReferentiel,
} from '../../services/serviceReferentiels.js'
import { televerserImage } from '../../services/serviceStockage.js'
import { depuisChampDate, versChampDate } from '../../utilitaires/champsDate.js'

const BUCKET_BOUTIQUE = 'medias-boutique'

// Valeurs de depart du formulaire (tout en texte, sauf les cases a cocher)
function valeursInitiales(config, ligne) {
  const valeurs = {}
  for (const champ of config.champs) {
    const brut = ligne ? ligne[champ.cle] : champ.defaut
    if (champ.type === 'checkbox') valeurs[champ.cle] = ligne ? Boolean(brut) : (brut ?? true)
    else if (champ.type === 'datetime') valeurs[champ.cle] = versChampDate(brut)
    else if (champ.type === 'time') valeurs[champ.cle] = brut ? String(brut).slice(0, 5) : ''
    else if (champ.type === 'color') valeurs[champ.cle] = brut || '#1d4e89'
    else valeurs[champ.cle] = brut == null ? '' : String(brut)
  }
  return valeurs
}

// Verifie la saisie et fabrique les donnees pour la base
function construireDonnees(config, valeurs) {
  const erreurs = []
  const donnees = {}
  for (const champ of config.champs) {
    const brut = valeurs[champ.cle]
    const texte = typeof brut === 'string' ? brut.trim() : brut

    if (champ.requis && !texte) erreurs.push(`« ${champ.label} » est obligatoire.`)
    if (champ.valider && typeof texte === 'string') {
      const probleme = champ.valider(texte)
      if (probleme) erreurs.push(probleme)
    }

    switch (champ.type) {
      case 'checkbox':
        donnees[champ.cle] = Boolean(brut)
        break
      case 'number': {
        if (texte === '') {
          donnees[champ.cle] = champ.nullable ? null : Number(champ.defaut ?? 0)
        } else {
          const n = Number(String(texte).replace(',', '.'))
          if (!Number.isFinite(n) || n < 0) erreurs.push(`« ${champ.label} » doit être un nombre positif.`)
          donnees[champ.cle] = n
        }
        break
      }
      case 'datetime':
        donnees[champ.cle] = depuisChampDate(texte)
        break
      case 'color':
        donnees[champ.cle] = texte || '#1d4e89'
        break
      default:
        donnees[champ.cle] = texte || null
    }
  }
  return { erreurs, donnees }
}

function FormulaireLigne({ config, ligne, lignes, onEnregistrer, onRetour, enCours, erreurServeur }) {
  const [valeurs, setValeurs] = useState(() => valeursInitiales(config, ligne))
  const [erreurs, setErreurs] = useState([])
  const [imageEnCours, setImageEnCours] = useState('')
  const [erreurImage, setErreurImage] = useState('')

  const modifier = (cle, valeur) => setValeurs((precedentes) => ({ ...precedentes, [cle]: valeur }))

  async function choisirImage(champ, evenement) {
    const fichier = evenement.target.files?.[0]
    evenement.target.value = ''
    if (!fichier) return
    setErreurImage('')
    setImageEnCours(champ.cle)
    try {
      const { url } = await televerserImage(BUCKET_BOUTIQUE, config.dossierImages ?? 'divers', fichier)
      modifier(champ.cle, url)
    } catch (e) {
      setErreurImage(e.message)
    } finally {
      setImageEnCours('')
    }
  }

  function valider(evenement) {
    evenement.preventDefault()
    const resultat = construireDonnees(config, valeurs)
    setErreurs(resultat.erreurs)
    if (resultat.erreurs.length > 0) return
    onEnregistrer(resultat.donnees)
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-8 pt-4">
      <button type="button" onClick={onRetour} className="text-sm font-medium text-[#1d7ea6]">
        ← {config.titre}
      </button>
      <h1 className="mt-2 text-xl font-bold text-[#0b4f6c]">
        {ligne ? 'Modifier' : config.libelleAjout}
      </h1>

      <form onSubmit={valider} noValidate className="mt-4 space-y-4 rounded-xl bg-white p-4">
        {config.champs.map((champ) => {
          const valeur = valeurs[champ.cle]
          const aide = champ.aide && <p className="mt-1 text-xs text-slate-500">{champ.aide}</p>

          if (champ.type === 'checkbox') {
            return (
              <CaseACocher
                key={champ.cle}
                checked={valeur}
                onChange={(e) => modifier(champ.cle, e.target.checked)}
              >
                {champ.label}
              </CaseACocher>
            )
          }
          if (champ.type === 'textarea') {
            return (
              <ZoneTexte
                key={champ.cle}
                label={champ.label}
                value={valeur}
                onChange={(e) => modifier(champ.cle, e.target.value)}
              />
            )
          }
          if (champ.type === 'select') {
            return (
              <Selection
                key={champ.cle}
                label={champ.label}
                value={valeur}
                onChange={(e) => modifier(champ.cle, e.target.value)}
              >
                {champ.options(lignes, ligne).map((o) => (
                  <option key={o.valeur} value={o.valeur}>
                    {o.libelle}
                  </option>
                ))}
              </Selection>
            )
          }
          if (champ.type === 'color') {
            return (
              <div key={champ.cle}>
                <label className="mb-1 block text-sm font-medium text-slate-700">{champ.label}</label>
                <input
                  type="color"
                  value={valeur}
                  onChange={(e) => modifier(champ.cle, e.target.value)}
                  className="h-12 w-24 rounded-xl border border-slate-300 bg-white p-1"
                />
              </div>
            )
          }
          if (champ.type === 'image') {
            return (
              <div key={champ.cle}>
                <p className="mb-1 text-sm font-medium text-slate-700">{champ.label}</p>
                {valeur && (
                  <img
                    src={valeur}
                    alt=""
                    className="mb-2 h-32 w-full rounded-xl object-cover"
                  />
                )}
                <div className="flex gap-2">
                  <label
                    className={`flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border border-[#0b4f6c] bg-white px-3 text-sm font-semibold text-[#0b4f6c] ${
                      imageEnCours ? 'pointer-events-none opacity-50' : ''
                    }`}
                  >
                    {imageEnCours === champ.cle
                      ? 'Envoi…'
                      : valeur
                        ? 'Changer l’image'
                        : 'Choisir une image'}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => choisirImage(champ, e)}
                      disabled={Boolean(imageEnCours)}
                    />
                  </label>
                  {valeur && (
                    <Bouton variante="secondaire" onClick={() => modifier(champ.cle, '')}>
                      Retirer
                    </Bouton>
                  )}
                </div>
              </div>
            )
          }

          const type =
            champ.type === 'datetime' ? 'datetime-local' : champ.type === 'number' ? 'number' : champ.type
          return (
            <div key={champ.cle}>
              <Champ
                label={champ.label}
                type={type}
                inputMode={champ.type === 'number' ? 'decimal' : undefined}
                value={valeur}
                onChange={(e) => modifier(champ.cle, e.target.value)}
                autoComplete="off"
              />
              {aide}
            </div>
          )
        })}

        {erreurs.length > 0 && (
          <ul className="space-y-1 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {erreurs.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
        <MessageErreur>{erreurImage || erreurServeur}</MessageErreur>

        <div className="grid grid-cols-2 gap-2">
          <Bouton variante="secondaire" onClick={onRetour} disabled={enCours}>
            Annuler
          </Bouton>
          <Bouton type="submit" enChargement={enCours} disabled={Boolean(imageEnCours)}>
            Enregistrer
          </Bouton>
        </div>
      </form>
    </div>
  )
}

// Page generique : liste + ajout + modification + suppression
export default function GestionListe({ config }) {
  const chargeur = useCallback(() => listerReferentiel(config.table, config.ordre), [config])
  const { donnees, chargement, erreur, recharger } = useDonnees(chargeur)
  const [edition, setEdition] = useState(null)
  const [suppression, setSuppression] = useState(null)
  const [enCours, setEnCours] = useState(false)
  const [erreurAction, setErreurAction] = useState('')
  const [info, setInfo] = useState('')

  const lignes = donnees ?? []

  async function enregistrer(donneesLigne) {
    setEnCours(true)
    setErreurAction('')
    try {
      await enregistrerReferentiel(config.table, edition.ligne?.id ?? null, donneesLigne)
      setEdition(null)
      setInfo('Enregistré.')
      recharger()
    } catch (e) {
      setErreurAction(e.message)
    } finally {
      setEnCours(false)
    }
  }

  async function supprimer() {
    setEnCours(true)
    setErreurAction('')
    try {
      await supprimerReferentiel(config.table, suppression.id)
      setSuppression(null)
      setInfo('Supprimé.')
      recharger()
    } catch (e) {
      setErreurAction(e.message)
    } finally {
      setEnCours(false)
    }
  }

  if (edition) {
    return (
      <FormulaireLigne
        key={edition.ligne?.id ?? 'nouvelle'}
        config={config}
        ligne={edition.ligne}
        lignes={lignes}
        onEnregistrer={enregistrer}
        onRetour={() => {
          setEdition(null)
          setErreurAction('')
        }}
        enCours={enCours}
        erreurServeur={erreurAction}
      />
    )
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-6 pt-4">
      <Link to="/vendeur/gestion" className="text-sm font-medium text-[#1d7ea6]">
        ← Gestion
      </Link>
      <h1 className="mt-2 text-xl font-bold text-[#0b4f6c]">{config.titre}</h1>
      <p className="mt-1 text-sm text-slate-600">{config.description}</p>

      <Bouton
        className="mt-3 w-full"
        onClick={() => {
          setInfo('')
          setErreurAction('')
          setEdition({ ligne: null })
        }}
      >
        {config.libelleAjout}
      </Bouton>

      {info && (
        <p role="status" className="mt-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {info}
        </p>
      )}
      <div className="mt-3 empty:hidden">
        <MessageErreur>{suppression ? '' : erreurAction || erreur}</MessageErreur>
      </div>

      {chargement && <Chargement />}

      {!chargement && !erreur && lignes.length === 0 && (
        <p className="mt-8 text-center text-slate-600">Rien pour le moment.</p>
      )}

      {lignes.length > 0 && (
        <ul className="mt-3 space-y-2">
          {lignes.map((ligne) => {
            const masquee = 'actif' in ligne && !ligne.actif
            const detail = config.detailLigne?.(ligne, lignes)
            return (
              <li key={ligne.id} className="rounded-xl bg-white p-3 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    {config.pastille && (
                      <span
                        className="inline-block size-4 shrink-0 rounded-full"
                        style={{ backgroundColor: config.pastille(ligne) }}
                        aria-hidden="true"
                      />
                    )}
                    <p className="truncate font-semibold text-slate-900">{config.titreLigne(ligne)}</p>
                  </div>
                  {masquee && (
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                      Masqué
                    </span>
                  )}
                </div>
                {detail && <p className="mt-0.5 text-sm text-slate-600">{detail}</p>}
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Bouton
                    variante="secondaire"
                    className="min-h-11"
                    onClick={() => {
                      setInfo('')
                      setErreurAction('')
                      setEdition({ ligne })
                    }}
                  >
                    Modifier
                  </Bouton>
                  <Bouton
                    variante="secondaire"
                    className="min-h-11 !border-red-600 !text-red-600"
                    onClick={() => {
                      setErreurAction('')
                      setSuppression(ligne)
                    }}
                  >
                    Supprimer
                  </Bouton>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Modale ouverte={Boolean(suppression)} onFermer={() => setSuppression(null)} titre="Supprimer ?">
        <p className="text-sm text-slate-700">
          Supprimer « {suppression ? config.titreLigne(suppression) : ''} » ? Cette action est
          définitive. Pour seulement le cacher aux clients, modifie-le et décoche la case de
          visibilité.
        </p>
        <div className="mt-3 empty:hidden">
          <MessageErreur>{erreurAction}</MessageErreur>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Bouton variante="secondaire" onClick={() => setSuppression(null)} disabled={enCours}>
            Retour
          </Bouton>
          <Bouton variante="danger" onClick={supprimer} enChargement={enCours}>
            Supprimer
          </Bouton>
        </div>
      </Modale>
    </div>
  )
}