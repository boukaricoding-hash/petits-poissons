import { useCallback, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Bouton from '../../composants/commun/Bouton.jsx'
import Champ from '../../composants/commun/Champ.jsx'
import { CaseACocher, Selection, ZoneTexte } from '../../composants/commun/ChampsFormulaire.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import ChoixEtiquettes from '../../composants/vendeur/ChoixEtiquettes.jsx'
import EditeurVariantes from '../../composants/vendeur/EditeurVariantes.jsx'
import GestionMedias from '../../composants/vendeur/GestionMedias.jsx'
import { infosStatutProduit, LISTE_STATUTS_PRODUIT } from '../../configuration/statutsProduit.js'
import { useDonnees } from '../../crochets/useDonnees.js'
import {
  chargerOptionsFormulaire,
  chargerProduitPourEdition,
  enregistrerProduit,
} from '../../services/serviceProduitsVendeur.js'
import {
  attributVide,
  formulaireVersDonnees,
  formulaireVide,
  produitVersFormulaire,
  validerFormulaire,
} from '../../utilitaires/formulaireProduit.js'

const CHAMP_DATE =
  'min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base outline-none focus:border-[#0b4f6c] focus:ring-2 focus:ring-[#0b4f6c]/30'

function Carte({ titre, aide, children }) {
  return (
    <section className="rounded-xl bg-white p-4">
      <h2 className="font-bold text-[#0b4f6c]">{titre}</h2>
      {aide && <p className="mt-1 text-xs text-slate-500">{aide}</p>}
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  )
}

function Formulaire({ initial, options, onEnregistre }) {
  const [f, setF] = useState(initial)
  const [erreurs, setErreurs] = useState([])
  const [erreurGenerale, setErreurGenerale] = useState('')
  const [envoi, setEnvoi] = useState(false)

  const maj = (champ, valeur) => setF((precedent) => ({ ...precedent, [champ]: valeur }))
  const racines = options.categories.filter((c) => !c.categorie_parente_id)

  function basculerCollection(id) {
    maj(
      'collections',
      f.collections.includes(id) ? f.collections.filter((c) => c !== id) : [...f.collections, id]
    )
  }

  function modifierAttribut(index, patch) {
    maj('attributs', f.attributs.map((a, i) => (i === index ? { ...a, ...patch } : a)))
  }

  async function soumettre(evenement) {
    evenement.preventDefault()
    setErreurGenerale('')
    const problemes = validerFormulaire(f)
    setErreurs(problemes)
    if (problemes.length > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setEnvoi(true)
    try {
      const idProduit = await enregistrerProduit(formulaireVersDonnees(f))
      await onEnregistre(idProduit, !f.id)
    } catch (e) {
      setErreurGenerale(e.message)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <>
      <form onSubmit={soumettre} noValidate className="space-y-3">
        {erreurs.length > 0 && (
          <ul className="space-y-1 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {erreurs.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
        <MessageErreur>{erreurGenerale}</MessageErreur>

        <Carte titre="Informations">
          <Champ label="Nom du produit" value={f.nom} onChange={(e) => maj('nom', e.target.value)} />
          <Champ
            label="Description courte"
            placeholder="Une phrase pour la carte produit"
            value={f.description_courte}
            onChange={(e) => maj('description_courte', e.target.value)}
          />
          <ZoneTexte
            label="Description détaillée"
            rows={5}
            value={f.description_longue}
            onChange={(e) => maj('description_longue', e.target.value)}
          />
          <Selection
            label="Rayon"
            value={f.categorie_id}
            onChange={(e) => maj('categorie_id', e.target.value)}
          >
            <option value="">Aucun rayon</option>
            {racines.map((r) => (
              <optgroup key={r.id} label={r.nom}>
                <option value={r.id}>{r.nom}</option>
                {options.categories
                  .filter((c) => c.categorie_parente_id === r.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {r.nom} › {c.nom}
                    </option>
                  ))}
              </optgroup>
            ))}
          </Selection>
          <Champ
            label="Origine"
            placeholder="Port de Lomé, marché de…"
            value={f.origine}
            onChange={(e) => maj('origine', e.target.value)}
          />
          <Champ
            label="Mots-clés de recherche"
            placeholder="sardines, frais, grillé (séparés par des virgules)"
            value={f.mots_cles}
            onChange={(e) => maj('mots_cles', e.target.value)}
          />
        </Carte>

        <Carte titre="Statut et disponibilité">
          <Selection label="Statut" value={f.statut} onChange={(e) => maj('statut', e.target.value)}>
            {LISTE_STATUTS_PRODUIT.map((s) => (
              <option key={s.valeur} value={s.valeur}>
                {s.libelle}
              </option>
            ))}
          </Selection>
          <p className="text-xs text-slate-500">{infosStatutProduit(f.statut).aide}</p>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Disponible à partir du (facultatif)
            </label>
            <input
              type="datetime-local"
              className={CHAMP_DATE}
              value={f.disponible_a_partir_de}
              onChange={(e) => maj('disponible_a_partir_de', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Disponible jusqu’au (facultatif)
            </label>
            <input
              type="datetime-local"
              className={CHAMP_DATE}
              value={f.disponible_jusqua}
              onChange={(e) => maj('disponible_jusqua', e.target.value)}
            />
          </div>
        </Carte>

        <Carte titre="Mise en avant" aide="Ces cases décident des rangées de l’accueil et des étiquettes.">
          <CaseACocher checked={f.vedette} onChange={(e) => maj('vedette', e.target.checked)}>
            Vedette (rangée « À la une »)
          </CaseACocher>
          <CaseACocher checked={f.nouveau} onChange={(e) => maj('nouveau', e.target.checked)}>
            Nouveau
          </CaseACocher>
          <CaseACocher checked={f.nouveau_venu} onChange={(e) => maj('nouveau_venu', e.target.checked)}>
            Nouveau venu
          </CaseACocher>
          <CaseACocher checked={f.en_promotion} onChange={(e) => maj('en_promotion', e.target.checked)}>
            En promotion
          </CaseACocher>
          <CaseACocher
            checked={f.meilleure_vente}
            onChange={(e) => maj('meilleure_vente', e.target.checked)}
          >
            Meilleure vente
          </CaseACocher>
          <CaseACocher checked={f.prioritaire} onChange={(e) => maj('prioritaire', e.target.checked)}>
            Priorité (affiché en premier)
          </CaseACocher>
          {f.prioritaire && (
            <Champ
              label="Rang de priorité"
              type="number"
              inputMode="numeric"
              value={f.rang_priorite}
              onChange={(e) => maj('rang_priorite', e.target.value)}
            />
          )}
        </Carte>

        <Carte
          titre="Formats et prix"
          aide="Chaque format a son prix, son stock et son prix d’achat (jamais visible des clients)."
        >
          <EditeurVariantes variantes={f.variantes} onChange={(v) => maj('variantes', v)} />
        </Carte>

        <Carte titre="Caractéristiques" aide="Fraîcheur, taille, conservation…">
          {f.attributs.map((a, i) => (
            <div key={a.cle} className="flex items-end gap-2">
              <Champ
                className="flex-1"
                label="Nom"
                placeholder="Conservation"
                value={a.nom}
                onChange={(e) => modifierAttribut(i, { nom: e.target.value })}
              />
              <Champ
                className="flex-1"
                label="Valeur"
                placeholder="2 jours au frais"
                value={a.valeur}
                onChange={(e) => modifierAttribut(i, { valeur: e.target.value })}
              />
              <button
                type="button"
                aria-label="Retirer cette caractéristique"
                onClick={() => maj('attributs', f.attributs.filter((_, k) => k !== i))}
                className="size-12 shrink-0 text-2xl leading-none text-slate-400"
              >
                ×
              </button>
            </div>
          ))}
          <Bouton
            variante="secondaire"
            className="w-full"
            onClick={() => maj('attributs', [...f.attributs, attributVide()])}
          >
            Ajouter une caractéristique
          </Bouton>
        </Carte>

        <Carte titre="Étiquettes" aide="Une période est facultative : par exemple « Nouveau » pendant 7 jours.">
          <ChoixEtiquettes
            etiquettes={options.etiquettes}
            valeur={f.etiquettes}
            onChange={(v) => maj('etiquettes', v)}
          />
        </Carte>

        <Carte titre="Collections" aide="Les rayons de l’accueil, comme « Arrivage du jour ».">
          {options.collections.length === 0 ? (
            <p className="text-sm text-slate-600">
              Aucune collection. Crée-les dans <em>Gestion → Collections</em>.
            </p>
          ) : (
            options.collections.map((c) => (
              <CaseACocher
                key={c.id}
                checked={f.collections.includes(c.id)}
                onChange={() => basculerCollection(c.id)}
              >
                {c.nom}
              </CaseACocher>
            ))
          )}
        </Carte>

        <div
          className="fixed inset-x-0 z-30 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]"
          style={{ bottom: 'calc(4rem + env(safe-area-inset-bottom))' }}
        >
          <div className="mx-auto max-w-xl">
            <Bouton type="submit" enChargement={envoi} className="w-full">
              Enregistrer le produit
            </Bouton>
          </div>
        </div>
      </form>

      <div className="mt-3">
        {f.id ? (
          <GestionMedias produitId={f.id} />
        ) : (
          <section className="rounded-xl bg-white p-4">
            <h2 className="font-bold text-[#0b4f6c]">Photos et vidéos</h2>
            <p className="mt-1 text-sm text-slate-600">
              Enregistre d’abord le produit : tu pourras ensuite ajouter ses photos et ses vidéos.
            </p>
          </section>
        )}
      </div>
    </>
  )
}

export default function FormulaireProduit() {
  const { id } = useParams()
  const emplacement = useLocation()
  const navigate = useNavigate()
  const [info, setInfo] = useState(emplacement.state?.info ?? '')

  const chargeurProduit = useCallback(
    () => (id ? chargerProduitPourEdition(id) : Promise.resolve(null)),
    [id]
  )
  const produit = useDonnees(chargeurProduit)
  const options = useDonnees(chargerOptionsFormulaire)

  async function apresEnregistrement(idProduit, estNouveau) {
    if (estNouveau) {
      navigate(`/vendeur/produits/${idProduit}`, {
        replace: true,
        state: { info: 'Produit créé. Tu peux maintenant ajouter les photos et les vidéos.' },
      })
      return
    }
    setInfo('Produit enregistré.')
    produit.recharger()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (produit.chargement || options.chargement) {
    return <Chargement message="Chargement du produit…" />
  }

  const probleme = produit.erreur || options.erreur
  if (probleme || (id && !produit.donnees)) {
    return (
      <div className="mx-auto max-w-sm px-4 py-12 text-center">
        <p className="text-slate-700">{probleme || 'Ce produit est introuvable.'}</p>
        <Link to="/vendeur/produits" className="mt-4 inline-block font-semibold text-[#1d7ea6]">
          ← Retour aux produits
        </Link>
      </div>
    )
  }

  const initial = id ? produitVersFormulaire(produit.donnees) : formulaireVide()

  return (
    <div className="mx-auto max-w-xl px-4 pb-40 pt-4">
      <Link to="/vendeur/produits" className="text-sm font-medium text-[#1d7ea6]">
        ← Produits
      </Link>
      <h1 className="mb-3 mt-2 text-xl font-bold text-[#0b4f6c]">
        {id ? initial.nom || 'Produit' : 'Nouveau produit'}
      </h1>
      {info && (
        <p role="status" className="mb-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {info}
        </p>
      )}
      <Formulaire
        key={`${id ?? 'nouveau'}-${produit.numero}`}
        initial={initial}
        options={options.donnees}
        onEnregistre={apresEnregistrement}
      />
    </div>
  )
}