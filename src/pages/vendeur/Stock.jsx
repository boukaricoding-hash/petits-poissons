import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Bouton from '../../composants/commun/Bouton.jsx'
import Champ from '../../composants/commun/Champ.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import Modale from '../../composants/commun/Modale.jsx'
import { useDonnees } from '../../crochets/useDonnees.js'
import { ajusterStock, chargerMouvements, chargerStockVendeur } from '../../services/serviceStock.js'
import { formaterDateHeure } from '../../utilitaires/dates.js'
import { normaliserTexte } from '../../utilitaires/produits.js'

const SEUIL_BAS = 5

const TYPES = [
  { valeur: 'entree', libelle: 'Entrée', aide: 'Tu as ajouté du stock (arrivage).' },
  { valeur: 'perte', libelle: 'Perte', aide: 'Poisson abîmé, jeté ou offert.' },
  { valeur: 'correction', libelle: 'Correction', aide: 'Tu indiques le stock réel après comptage.' },
]

const LIBELLES_MOUVEMENT = { entree: 'Entrée', vente: 'Vente', perte: 'Perte', correction: 'Correction' }

function signe(mouvement) {
  if (mouvement.type === 'entree') return `+${mouvement.quantite}`
  if (mouvement.type === 'correction') {
    return mouvement.quantite > 0 ? `+${mouvement.quantite}` : String(mouvement.quantite)
  }
  return `−${mouvement.quantite}`
}

function ModaleStock({ ligne, onFermer, onAjuste }) {
  const chargeur = useCallback(() => chargerMouvements(ligne.id), [ligne.id])
  const { donnees: mouvements, chargement } = useDonnees(chargeur)
  const [type, setType] = useState('entree')
  const [quantite, setQuantite] = useState('')
  const [motif, setMotif] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  const infosType = TYPES.find((t) => t.valeur === type)

  async function valider(evenement) {
    evenement.preventDefault()
    const n = Number(quantite)
    const minimum = type === 'correction' ? 0 : 1
    if (quantite.trim() === '' || !Number.isInteger(n) || n < minimum) {
      setErreur('Indiquez une quantité valide (nombre entier).')
      return
    }
    setEnvoi(true)
    setErreur('')
    try {
      await ajusterStock({ varianteId: ligne.id, type, quantite: n, motif })
      await onAjuste()
    } catch (e) {
      setErreur(e.message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <Modale ouverte onFermer={onFermer} titre={`${ligne.produit} · ${ligne.variante}`}>
      <p className="text-sm text-slate-700">
        Stock actuel : <strong>{ligne.stock}</strong>
      </p>

      <form onSubmit={valider} noValidate className="mt-3 space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map((t) => (
            <button
              key={t.valeur}
              type="button"
              aria-pressed={type === t.valeur}
              onClick={() => setType(t.valeur)}
              className={`min-h-11 rounded-xl border px-2 text-sm font-medium ${
                type === t.valeur
                  ? 'border-[#0b4f6c] bg-[#0b4f6c] text-white'
                  : 'border-slate-300 bg-white text-slate-700'
              }`}
            >
              {t.libelle}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500">{infosType.aide}</p>

        <Champ
          label={type === 'correction' ? 'Nouveau stock' : 'Quantité'}
          type="number"
          inputMode="numeric"
          value={quantite}
          onChange={(e) => setQuantite(e.target.value)}
        />
        <Champ
          label="Motif (facultatif)"
          value={motif}
          onChange={(e) => setMotif(e.target.value)}
          autoComplete="off"
        />
        <MessageErreur>{erreur}</MessageErreur>
        <div className="grid grid-cols-2 gap-2">
          <Bouton variante="secondaire" onClick={onFermer} disabled={envoi}>
            Fermer
          </Bouton>
          <Bouton type="submit" enChargement={envoi}>
            Enregistrer
          </Bouton>
        </div>
      </form>

      <div className="mt-5 border-t border-slate-100 pt-3">
        <p className="text-sm font-semibold text-slate-700">Derniers mouvements</p>
        {chargement && <p className="mt-1 text-sm text-slate-500">Chargement…</p>}
        {mouvements?.length === 0 && <p className="mt-1 text-sm text-slate-500">Aucun mouvement.</p>}
        <ul className="mt-1 space-y-1 text-sm">
          {(mouvements ?? []).map((m) => (
            <li key={m.id} className="flex justify-between gap-2 text-slate-700">
              <span>
                <span className="font-medium">{LIBELLES_MOUVEMENT[m.type] ?? m.type}</span>
                {m.motif ? <span className="text-xs text-slate-500"> · {m.motif}</span> : null}
                <span className="block text-xs text-slate-500">{formaterDateHeure(m.cree_le)}</span>
              </span>
              <span className="shrink-0 font-semibold">{signe(m)}</span>
            </li>
          ))}
        </ul>
      </div>
    </Modale>
  )
}

export default function Stock() {
  const { donnees, chargement, erreur, recharger } = useDonnees(chargerStockVendeur)
  const [recherche, setRecherche] = useState('')
  const [filtre, setFiltre] = useState('tous')
  const [choisie, setChoisie] = useState(null)

  const affichees = useMemo(() => {
    const terme = normaliserTexte(recherche)
    return (donnees ?? []).filter((l) => {
      if (terme && !normaliserTexte(`${l.produit} ${l.variante}`).includes(terme)) return false
      if (filtre === 'bas') return l.stock > 0 && l.stock <= SEUIL_BAS
      if (filtre === 'epuise') return l.stock === 0
      return true
    })
  }, [donnees, recherche, filtre])

  async function apresAjustement() {
    setChoisie(null)
    recharger()
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-6 pt-4">
      <Link to="/vendeur/gestion" className="text-sm font-medium text-[#1d7ea6]">
        ← Gestion
      </Link>
      <h1 className="mt-2 text-xl font-bold text-[#0b4f6c]">Stock</h1>

      <Champ
        className="mt-3"
        label="Rechercher"
        type="search"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        placeholder="Produit ou format"
        autoComplete="off"
      />

      <div className="mt-3 flex gap-2">
        {[
          { valeur: 'tous', libelle: 'Tous' },
          { valeur: 'bas', libelle: `Stock bas (≤ ${SEUIL_BAS})` },
          { valeur: 'epuise', libelle: 'Épuisés' },
        ].map((f) => (
          <button
            key={f.valeur}
            type="button"
            aria-pressed={filtre === f.valeur}
            onClick={() => setFiltre(f.valeur)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium ${
              filtre === f.valeur
                ? 'border-[#0b4f6c] bg-[#0b4f6c] text-white'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {f.libelle}
          </button>
        ))}
      </div>

      {chargement && <Chargement message="Chargement du stock…" />}
      <div className="mt-3 empty:hidden">
        <MessageErreur>{erreur}</MessageErreur>
      </div>

      {!chargement && !erreur && affichees.length === 0 && (
        <p className="mt-8 text-center text-slate-600">Aucun format trouvé.</p>
      )}

      {affichees.length > 0 && (
        <ul className="mt-3 space-y-2">
          {affichees.map((l) => (
            <li key={l.id} className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">{l.produit}</p>
                <p className="text-sm text-slate-600">
                  {l.variante}
                  {!l.actif ? ' · désactivé' : ''}
                </p>
              </div>
              <p
                className={`w-12 shrink-0 text-center text-2xl font-bold ${
                  l.stock === 0 ? 'text-red-600' : l.stock <= SEUIL_BAS ? 'text-amber-600' : 'text-slate-900'
                }`}
              >
                {l.stock}
              </p>
              <Bouton variante="secondaire" className="min-h-11 shrink-0 px-3" onClick={() => setChoisie(l)}>
                Ajuster
              </Bouton>
            </li>
          ))}
        </ul>
      )}

      {choisie && (
        <ModaleStock
          key={choisie.id}
          ligne={choisie}
          onFermer={() => setChoisie(null)}
          onAjuste={apresAjustement}
        />
      )}
    </div>
  )
}