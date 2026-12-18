import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Champ from '../../composants/commun/Champ.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import { infosStatutProduit, LISTE_STATUTS_PRODUIT } from '../../configuration/statutsProduit.js'
import { useDonnees } from '../../crochets/useDonnees.js'
import { chargerProduitsVendeur } from '../../services/serviceProduitsVendeur.js'
import { formaterPrix } from '../../utilitaires/formaterPrix.js'
import { normaliserTexte } from '../../utilitaires/produits.js'

function photoDe(produit) {
  const images = (produit.medias_produit || [])
    .filter((m) => m.type === 'image')
    .sort((a, b) => Number(b.principale) - Number(a.principale) || a.ordre - b.ordre)
  return images[0] ? images[0].miniature_url || images[0].url : null
}

export default function Produits() {
  const { donnees, chargement, erreur } = useDonnees(chargerProduitsVendeur)
  const [recherche, setRecherche] = useState('')
  const [statut, setStatut] = useState('')

  const affiches = useMemo(() => {
    const terme = normaliserTexte(recherche)
    return (donnees ?? []).filter(
      (p) => (!statut || p.statut === statut) && (!terme || normaliserTexte(p.nom).includes(terme))
    )
  }, [donnees, recherche, statut])

  return (
    <div className="mx-auto max-w-xl px-4 pb-6 pt-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-[#0b4f6c]">Produits</h1>
        <Link
          to="/vendeur/produits/nouveau"
          className="flex min-h-11 items-center rounded-xl bg-[#0b4f6c] px-4 text-sm font-semibold text-white"
        >
          + Nouveau
        </Link>
      </div>

      <Champ
        className="mt-3"
        label="Rechercher"
        type="search"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        placeholder="Nom du produit"
        autoComplete="off"
      />

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        {[{ valeur: '', libelle: 'Tous' }, ...LISTE_STATUTS_PRODUIT].map((filtre) => (
          <button
            key={filtre.valeur || 'tous'}
            type="button"
            onClick={() => setStatut(filtre.valeur)}
            aria-pressed={statut === filtre.valeur}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium ${
              statut === filtre.valeur
                ? 'border-[#0b4f6c] bg-[#0b4f6c] text-white'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {filtre.libelle}
          </button>
        ))}
      </div>

      {chargement && <Chargement message="Chargement des produits…" />}
      <div className="mt-3 empty:hidden">
        <MessageErreur>{erreur}</MessageErreur>
      </div>

      {!chargement && !erreur && affiches.length === 0 && (
        <p className="mt-8 text-center text-slate-600">
          {donnees?.length ? 'Aucun produit ne correspond.' : 'Aucun produit. Crée le premier !'}
        </p>
      )}

      {affiches.length > 0 && (
        <ul className="mt-3 space-y-2">
          {affiches.map((produit) => {
            const actives = (produit.variantes || []).filter((v) => v.actif)
            const prixMin = actives.length ? Math.min(...actives.map((v) => Number(v.prix_vente))) : null
            const stockTotal = actives.reduce((total, v) => total + v.stock, 0)
            const photo = photoDe(produit)
            const infos = infosStatutProduit(produit.statut)
            return (
              <li key={produit.id}>
                <Link
                  to={`/vendeur/produits/${produit.id}`}
                  className="flex gap-3 rounded-xl bg-white p-3 shadow-sm"
                >
                  <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 text-2xl">
                    {photo ? (
                      <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <span aria-hidden="true">🐟</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate font-semibold text-slate-900">{produit.nom}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${infos.classes}`}
                      >
                        {infos.libelle}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {prixMin === null ? 'Aucun format actif' : `Dès ${formaterPrix(prixMin)}`}
                    </p>
                    <p
                      className={`text-xs ${
                        actives.length > 0 && stockTotal === 0 ? 'font-semibold text-red-600' : 'text-slate-500'
                      }`}
                    >
                      {actives.length === 0
                        ? ''
                        : stockTotal === 0
                          ? 'Stock épuisé'
                          : `Stock total : ${stockTotal}`}
                    </p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}