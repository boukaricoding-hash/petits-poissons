import { useCallback, useState } from 'react'
import Bouton from '../commun/Bouton.jsx'
import Champ from '../commun/Champ.jsx'
import { CaseACocher, Selection, ZoneTexte } from '../commun/ChampsFormulaire.jsx'
import Chargement from '../commun/Chargement.jsx'
import Modale from '../commun/Modale.jsx'
import { useDonnees } from '../../crochets/useDonnees.js'
import {
  enregistrerLigne,
  listerTable,
  supprimerLigne,
} from '../../services/serviceTablesSimples.js'

function aujourdhui() {
  return new Date().toISOString().slice(0, 10)
}

function valeursInitiales(config, ligne) {
  const valeurs = {}
  for (const c of config.champs) {
    if (ligne) valeurs[c.nom] = ligne[c.nom] ?? (c.type === 'case' ? false : '')
    else if (c.type === 'date') valeurs[c.nom] = aujourdhui()
    else if (c.type === 'case') valeurs[c.nom] = c.defaut ?? true
    else valeurs[c.nom] = c.defaut ?? ''
  }
  return valeurs
}

function versDonnees(config, valeurs) {
  const donnees = {}
  for (const c of config.champs) {
    const v = valeurs[c.nom]
    if (c.type === 'case') donnees[c.nom] = Boolean(v)
    else if (c.type === 'nombre') donnees[c.nom] = v === '' || v == null ? null : Number(v)
    else {
      const texte = typeof v === 'string' ? v.trim() : v
      donnees[c.nom] = texte === '' ? null : texte
    }
  }
  return donnees
}

function Saisie({ champ, valeur, onChange }) {
  const { nom, label, type = 'texte' } = champ
  if (type === 'zone') {
    return <ZoneTexte label={label} rows={4} value={valeur} onChange={(e) => onChange(nom, e.target.value)} />
  }
  if (type === 'case') {
    return (
      <CaseACocher checked={Boolean(valeur)} onChange={(e) => onChange(nom, e.target.checked)}>
        {label}
      </CaseACocher>
    )
  }
  if (type === 'liste') {
    return (
      <Selection label={label} value={valeur} onChange={(e) => onChange(nom, e.target.value)}>
        {champ.options.map((o) => (
          <option key={o.valeur} value={o.valeur}>
            {o.libelle}
          </option>
        ))}
      </Selection>
    )
  }
  return (
    <Champ
      label={label}
      type={type === 'nombre' ? 'number' : type === 'date' ? 'date' : 'text'}
      inputMode={type === 'nombre' ? 'decimal' : undefined}
      step={type === 'nombre' ? 'any' : undefined}
      value={valeur}
      onChange={(e) => onChange(nom, e.target.value)}
    />
  )
}

// Liste + formulaire d'ajout / modification / suppression, piloté par une configuration
export default function GestionSimple({ config }) {
  const chargeur = useCallback(() => listerTable(config.table, config.ordre), [config])
  const { donnees, erreur, chargement, recharger } = useDonnees(chargeur)

  const [edition, setEdition] = useState(null)
  const [valeurs, setValeurs] = useState({})
  const [messageErreur, setMessageErreur] = useState('')
  const [enCours, setEnCours] = useState(false)
  const [aSupprimer, setASupprimer] = useState(null)

  function ouvrir(ligne) {
    setValeurs(valeursInitiales(config, ligne))
    setMessageErreur('')
    setEdition({ ligne })
  }

  function changer(nom, valeur) {
    setValeurs((precedent) => ({ ...precedent, [nom]: valeur }))
  }

  async function enregistrer(e) {
    e.preventDefault()
    for (const c of config.champs) {
      if (c.requis && (valeurs[c.nom] === '' || valeurs[c.nom] == null)) {
        setMessageErreur(`« ${c.label} » est obligatoire.`)
        return
      }
    }
    setEnCours(true)
    setMessageErreur('')
    try {
      await enregistrerLigne(config.table, edition.ligne?.id ?? null, versDonnees(config, valeurs))
      setEdition(null)
      recharger()
    } catch (err) {
      setMessageErreur(err.message)
    } finally {
      setEnCours(false)
    }
  }

  async function confirmerSuppression() {
    setEnCours(true)
    setMessageErreur('')
    try {
      await supprimerLigne(config.table, aSupprimer.id)
      setASupprimer(null)
      recharger()
    } catch (err) {
      setMessageErreur(err.message)
    } finally {
      setEnCours(false)
    }
  }

  if (chargement) return <Chargement />

  return (
    <div className="mx-auto max-w-xl px-4 pb-6 pt-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#0b4f6c]">{config.titre}</h1>
        <Bouton onClick={() => ouvrir(null)}>Ajouter</Bouton>
      </div>

      {erreur && <p role="alert" className="mt-3 text-sm text-red-600">{erreur}</p>}

      {donnees && donnees.length === 0 && <p className="mt-4 text-slate-600">{config.vide}</p>}

      <ul className="mt-3 space-y-2">
        {(donnees ?? []).map((ligne) => (
          <li key={ligne.id} className="rounded-xl bg-white p-4 shadow-sm">
            <p className="font-semibold text-slate-900">{config.titreLigne(ligne)}</p>
            {config.detailLigne && (
              <p className="mt-0.5 text-sm text-slate-600">{config.detailLigne(ligne)}</p>
            )}
            <div className="mt-3 flex gap-2">
              <Bouton variante="secondaire" className="flex-1" onClick={() => ouvrir(ligne)}>
                Modifier
              </Bouton>
              <Bouton
                variante="danger"
                className="flex-1"
                onClick={() => {
                  setMessageErreur('')
                  setASupprimer(ligne)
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
        titre={edition?.ligne ? 'Modifier' : 'Ajouter'}
      >
        <form onSubmit={enregistrer} className="space-y-3">
          {config.champs.map((champ) => (
            <Saisie key={champ.nom} champ={champ} valeur={valeurs[champ.nom]} onChange={changer} />
          ))}
          {messageErreur && <p role="alert" className="text-sm text-red-600">{messageErreur}</p>}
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

      <Modale ouverte={aSupprimer !== null} onFermer={() => setASupprimer(null)} titre="Supprimer cet élément ?">
        <p className="text-slate-600">Cette action est définitive.</p>
        {messageErreur && <p role="alert" className="mt-2 text-sm text-red-600">{messageErreur}</p>}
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