import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Etiquette from '../commun/Etiquette'
import BoutonFavori from './BoutonFavori'
import { usePanier } from '../../crochets/usePanier'
import { etatProduit } from '../../utilitaires/disponibilite'
import { formaterPrix } from '../../utilitaires/formaterPrix'
import {
  etiquettesDuProduit,
  variantePlusEconomique,
  variantesActives,
} from '../../utilitaires/produits'

// Duree d'affichage de la confirmation "Ajoute au panier" (en millisecondes)
const DUREE_RETOUR = 2000

const ICONE = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

function IconePlus() {
  return (
    <svg {...ICONE}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

function IconeCoche() {
  return (
    <svg {...ICONE}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}

// Carte produit : carte blanche, photo en haut, nom, courte description, prix,
// et un bouton "+" dans le coin bas-droit qui ajoute au panier (un seul format),
// sinon il ouvre la fiche du produit.
function CarteProduit({ produit }) {
  const { ajouter, lignes } = usePanier()
  const [retour, setRetour] = useState(null)
  const minuteur = useRef(null)

  useEffect(() => () => clearTimeout(minuteur.current), [])

  const photos = [...(produit.medias_produit || [])].sort(
    (a, b) => Number(b.principale) - Number(a.principale) || a.ordre - b.ordre
  )
  const photo = photos[0]
  const moinsCher = variantePlusEconomique(produit)
  const variantes = variantesActives(produit)
  const plusieursVariantes = variantes.length > 1
  const etiquettes = etiquettesDuProduit(produit).slice(0, 2)
  const enRupture = produit.statut === 'rupture'
  const bientot = produit.statut === 'bientot_disponible'

  // Nombre d'exemplaires de ce produit deja dans le panier (tous formats confondus)
  const dansLePanier = lignes
    .filter((l) => variantes.some((v) => v.id === l.varianteId))
    .reduce((total, l) => total + l.quantite, 0)

  // Ajout direct : un seul format, produit commandable, stock suffisant pour le minimum
  const unique = variantes.length === 1 ? variantes[0] : null
  const quantiteDepart = unique?.quantite_minimale ?? 1
  const ajoutDirect = Boolean(
    unique && etatProduit(produit).commandable && unique.stock >= quantiteDepart
  )

  function annoncer(valeur) {
    setRetour(valeur)
    clearTimeout(minuteur.current)
    minuteur.current = setTimeout(() => setRetour(null), DUREE_RETOUR)
  }

  function ajouterAuPanier(evenement) {
    // Pas d'ajout direct : on laisse le lien ouvrir la fiche du produit
    if (!ajoutDirect) return
    // Le bouton est dans un lien : on empeche d'ouvrir la fiche
    evenement.preventDefault()
    evenement.stopPropagation()
    const maximum = Math.min(unique.quantite_maximale ?? Infinity, unique.stock)
    if (dansLePanier + quantiteDepart > maximum) {
      annoncer('maximum')
      return
    }
    ajouter(unique.id, quantiteDepart)
    annoncer('ajoute')
  }

  const fondBouton =
    retour === 'ajoute' ? 'bg-emerald-600' : retour === 'maximum' ? 'bg-amber-600' : 'bg-nuit'

  const etiquetteBouton = ajoutDirect
    ? `Ajouter au panier${dansLePanier > 0 ? ` (${dansLePanier} déjà dans le panier)` : ''}`
    : 'Voir le produit'

  return (
    <Link to={`/produit/${produit.id}`} className="block h-full">
      <article className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-white p-2 shadow-[0_6px_16px_rgba(15,37,87,0.08)]">
        {/* Haut : la photo en entier sur un fond bleu tres clair, avec les etiquettes dessus */}
        <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#e6f1fa] to-[#f7fbfe] p-2 text-5xl">
          {photo ? (
            <img
              src={photo.url}
              alt={produit.nom}
              loading="lazy"
              className={`h-full w-full object-contain mix-blend-multiply ${enRupture ? 'opacity-50' : ''}`}
            />
          ) : (
            <span aria-hidden="true">🐟</span>
          )}
          {etiquettes.length > 0 && (
            <div className="absolute left-1.5 top-1.5 flex flex-col items-start gap-1">
              {etiquettes.map((e) => (
                <Etiquette key={e.cle} etiquette={e} />
              ))}
            </div>
          )}
        </div>

        {/* Milieu : nom + coeur, puis courte description */}
        <div className="mt-2 flex items-center justify-between gap-1 pl-1.5">
          <h2 className="truncate text-sm font-bold text-nuit">{produit.nom}</h2>
          <BoutonFavori produitId={produit.id} compact />
        </div>
        {produit.description_courte && (
          <p className="truncate pl-1.5 text-xs text-gray-500">{produit.description_courte}</p>
        )}

        {/* Bas : prix (ou confirmation), avec de la place a droite pour le bouton "+" */}
        {moinsCher && (
          <p
            role="status"
            className="mt-auto flex min-h-8 flex-wrap items-baseline gap-x-1.5 pl-1.5 pr-10 pt-1.5"
          >
            {retour === 'ajoute' && (
              <span className="text-sm font-bold text-emerald-600">Ajouté au panier</span>
            )}
            {retour === 'maximum' && (
              <span className="text-sm font-bold text-amber-600">Maximum atteint</span>
            )}
            {!retour && (
              <>
                {plusieursVariantes && (
                  <span className="text-xs font-semibold text-gray-500">Dès</span>
                )}
                <span className="text-base font-extrabold text-nuit">
                  {formaterPrix(moinsCher.prix_vente)}
                </span>
                {moinsCher.ancien_prix && (
                  <span className="text-xs text-gray-400 line-through">
                    {formaterPrix(moinsCher.ancien_prix)}
                  </span>
                )}
                {!plusieursVariantes && moinsCher.nom && (
                  <span className="text-[11px] font-semibold text-gray-500">{moinsCher.nom}</span>
                )}
              </>
            )}
          </p>
        )}

        {enRupture && <p className="pl-1.5 pt-1 text-xs font-semibold text-red-600">Rupture de stock</p>}
        {bientot && <p className="pl-1.5 pt-1 text-xs font-semibold text-amber-600">Bientôt disponible</p>}

        {/* Bouton "+" dans le coin bas-droit, avec le compteur du panier */}
        <button
          type="button"
          onClick={ajouterAuPanier}
          aria-label={etiquetteBouton}
          className={`absolute bottom-0 right-0 flex size-11 items-center justify-center rounded-tl-2xl rounded-br-3xl text-white transition-colors active:brightness-90 ${fondBouton}`}
        >
          {retour === 'ajoute' ? <IconeCoche /> : <IconePlus />}
          {dansLePanier > 0 && (
            <span
              aria-hidden="true"
              className="absolute -left-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-corail px-1 text-[11px] font-bold leading-none text-white"
            >
              {dansLePanier > 99 ? '99+' : dansLePanier}
            </span>
          )}
        </button>
      </article>
    </Link>
  )
}

export default CarteProduit