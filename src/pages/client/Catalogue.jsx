import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Bouton from '../../composants/commun/Bouton.jsx'
import Modale from '../../composants/commun/Modale.jsx'
import CarteProduit from '../../composants/produit/CarteProduit'
import CarteSquelette from '../../composants/produit/CarteSquelette'
import { useCategories } from '../../crochets/useCategories'
import { useCollections } from '../../crochets/useCollections'
import { useProduits } from '../../crochets/useProduits'
import {
  correspondALaRecherche,
  optionsEtiquettes,
  prixMinimum,
  toutesEtiquettes,
  trierProduits,
} from '../../utilitaires/produits'

const TRIS = [
  { valeur: 'pertinence', libelle: 'Recommandés' },
  { valeur: 'nouveautes', libelle: 'Nouveautés' },
  { valeur: 'prix_asc', libelle: 'Prix croissant' },
  { valeur: 'prix_desc', libelle: 'Prix décroissant' },
  { valeur: 'populaire', libelle: 'Popularité' },
]

const CHAMP_SELECTION =
  'min-h-12 w-full rounded-xl border border-gray-300 bg-white px-3 text-base outline-none focus:border-marine focus:ring-2 focus:ring-marine/30'

function Pastille({ actif, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium shadow-sm ${
        actif ? 'bg-marine text-white' : 'bg-white text-marine'
      }`}
    >
      {children}
    </button>
  )
}

// Catalogue : tout est garde dans l'adresse (?q=...&cat=...&tri=...)
// donc le bouton retour du telephone retrouve les memes filtres.
function Catalogue() {
  const [parametres, setParametres] = useSearchParams()
  const { produits, chargement: chargementProduits, erreur } = useProduits()
  const { categories } = useCategories()
  const { collections, chargement: chargementCollections } = useCollections()
  const [filtresOuverts, setFiltresOuverts] = useState(false)

  const q = parametres.get('q') ?? ''
  const cat = parametres.get('cat') ?? ''
  const tri = parametres.get('tri') ?? 'pertinence'
  const etiquette = parametres.get('etiquette') ?? ''
  const collectionId = parametres.get('collection') ?? ''
  const prixMin = parametres.get('min') ?? ''
  const prixMax = parametres.get('max') ?? ''
  const [texte, setTexte] = useState(q)

  const chargement = chargementProduits || (Boolean(collectionId) && chargementCollections)

  function modifier(cle, valeur) {
    const suivants = new URLSearchParams(parametres)
    if (valeur) suivants.set(cle, valeur)
    else suivants.delete(cle)
    setParametres(suivants, { replace: true })
  }

  function toutEffacer() {
    setTexte('')
    setParametres({}, { replace: true })
  }

  const racines = categories.filter((c) => !c.categorie_parente_id)
  const selectionnee = categories.find((c) => c.id === cat)
  const racineActive = selectionnee?.categorie_parente_id
    ? categories.find((c) => c.id === selectionnee.categorie_parente_id)
    : selectionnee
  const sousCategories = racineActive
    ? categories.filter((c) => c.categorie_parente_id === racineActive.id)
    : []

  const collectionActive = collections.find((c) => c.id === collectionId)
  const optionsFiltre = useMemo(() => optionsEtiquettes(produits), [produits])

  const resultats = useMemo(() => {
    const ids = new Set()
    if (cat) {
      ids.add(cat)
      categories.forEach((c) => {
        if (c.categorie_parente_id === cat) ids.add(c.id)
      })
    }
    const idsCollection = collectionId
      ? new Set((collectionActive?.collections_produits ?? []).map((l) => l.produit_id))
      : null
    const min = prixMin === '' ? null : Number(prixMin)
    const max = prixMax === '' ? null : Number(prixMax)

    const gardes = produits.filter((p) => {
      if (!correspondALaRecherche(p, q)) return false
      if (cat && !ids.has(p.categorie_id)) return false
      if (idsCollection && !idsCollection.has(p.id)) return false
      if (etiquette && !toutesEtiquettes(p).some((e) => e.cle === etiquette)) return false
      const prix = prixMinimum(p)
      if (min !== null && (prix === null || prix < min)) return false
      if (max !== null && (prix === null || prix > max)) return false
      return true
    })
    return trierProduits(gardes, tri)
  }, [produits, categories, collectionActive, collectionId, q, cat, etiquette, prixMin, prixMax, tri])

  const nombreFiltres = [etiquette, prixMin, prixMax].filter(Boolean).length
  const aDesCriteres = Boolean(q || cat || etiquette || collectionId || prixMin || prixMax)

  return (
    <div className="px-4 pb-6 pt-4">
      <h1 className="text-xl font-bold text-marine">Catalogue</h1>

      <input
        type="search"
        value={texte}
        onChange={(e) => {
          setTexte(e.target.value)
          modifier('q', e.target.value)
        }}
        placeholder="Rechercher un poisson…"
        aria-label="Rechercher un poisson"
        className="mt-3 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 text-base outline-none focus:border-marine focus:ring-2 focus:ring-marine/30"
      />

      {collectionId && !chargement && (
        <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-4 py-2 text-sm shadow-sm">
          <span className="font-semibold text-marine">
            {collectionActive ? collectionActive.nom : 'Cette collection n’est plus disponible'}
          </span>
          <button
            type="button"
            onClick={() => modifier('collection', '')}
            aria-label="Retirer la collection"
            className="px-2 text-xl leading-none text-gray-400"
          >
            ×
          </button>
        </div>
      )}

      {racines.length > 0 && (
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          <Pastille actif={!cat} onClick={() => modifier('cat', '')}>
            Tout
          </Pastille>
          {racines.map((c) => (
            <Pastille key={c.id} actif={racineActive?.id === c.id} onClick={() => modifier('cat', c.id)}>
              {c.nom}
            </Pastille>
          ))}
        </div>
      )}

      {sousCategories.length > 0 && (
        <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          <Pastille actif={cat === racineActive.id} onClick={() => modifier('cat', racineActive.id)}>
            Tous les {racineActive.nom.toLowerCase()}
          </Pastille>
          {sousCategories.map((c) => (
            <Pastille key={c.id} actif={cat === c.id} onClick={() => modifier('cat', c.id)}>
              {c.nom}
            </Pastille>
          ))}
        </div>
      )}

      <div className="mt-3 flex gap-2">
        <select
          value={TRIS.some((t) => t.valeur === tri) ? tri : 'pertinence'}
          onChange={(e) => modifier('tri', e.target.value === 'pertinence' ? '' : e.target.value)}
          aria-label="Trier par"
          className={CHAMP_SELECTION}
        >
          {TRIS.map((t) => (
            <option key={t.valeur} value={t.valeur}>
              {t.libelle}
            </option>
          ))}
        </select>
        <Bouton variante="secondaire" className="shrink-0" onClick={() => setFiltresOuverts(true)}>
          Filtres{nombreFiltres > 0 ? ` (${nombreFiltres})` : ''}
        </Bouton>
      </div>

      {erreur && <p className="mt-4 rounded-xl bg-red-100 p-3 text-center text-red-700">{erreur}</p>}

      {chargement && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <CarteSquelette key={n} />
          ))}
        </div>
      )}

      {!chargement && !erreur && (
        <>
          <p className="mt-4 text-sm text-gray-600">
            {resultats.length === 0
              ? 'Aucun résultat'
              : `${resultats.length} produit${resultats.length > 1 ? 's' : ''}`}
          </p>

          {resultats.length === 0 ? (
            <div className="mt-6 text-center">
              <p className="text-gray-600">
                {aDesCriteres
                  ? 'Aucun poisson ne correspond à votre recherche.'
                  : 'Aucun produit pour le moment.'}
              </p>
              {aDesCriteres && (
                <Bouton variante="secondaire" className="mt-4" onClick={toutEffacer}>
                  Effacer la recherche et les filtres
                </Bouton>
              )}
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-3">
              {resultats.map((produit) => (
                <CarteProduit key={produit.id} produit={produit} />
              ))}
            </div>
          )}
        </>
      )}

      <Modale ouverte={filtresOuverts} onFermer={() => setFiltresOuverts(false)} titre="Filtres">
        <div className="space-y-4">
          <div>
            <label htmlFor="filtre-etiquette" className="mb-1 block text-sm font-medium text-slate-700">
              Étiquette
            </label>
            <select
              id="filtre-etiquette"
              value={etiquette}
              onChange={(e) => modifier('etiquette', e.target.value)}
              className={CHAMP_SELECTION}
            >
              <option value="">Toutes</option>
              {optionsFiltre.map((e) => (
                <option key={e.cle} value={e.cle}>
                  {e.libelle}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="prix-min" className="mb-1 block text-sm font-medium text-slate-700">
                Prix min (FCFA)
              </label>
              <input
                id="prix-min"
                type="number"
                inputMode="numeric"
                min="0"
                value={prixMin}
                onChange={(e) => modifier('min', e.target.value)}
                className={CHAMP_SELECTION}
              />
            </div>
            <div>
              <label htmlFor="prix-max" className="mb-1 block text-sm font-medium text-slate-700">
                Prix max (FCFA)
              </label>
              <input
                id="prix-max"
                type="number"
                inputMode="numeric"
                min="0"
                value={prixMax}
                onChange={(e) => modifier('max', e.target.value)}
                className={CHAMP_SELECTION}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <Bouton
              variante="secondaire"
              className="flex-1"
              onClick={() => {
                const suivants = new URLSearchParams(parametres)
                ;['etiquette', 'min', 'max'].forEach((cle) => suivants.delete(cle))
                setParametres(suivants, { replace: true })
              }}
            >
              Réinitialiser
            </Bouton>
            <Bouton className="flex-1" onClick={() => setFiltresOuverts(false)}>
              Voir {resultats.length} produit{resultats.length > 1 ? 's' : ''}
            </Bouton>
          </div>
        </div>
      </Modale>
    </div>
  )
}

export default Catalogue