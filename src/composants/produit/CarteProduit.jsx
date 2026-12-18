import { Link } from 'react-router-dom'
import Etiquette from '../commun/Etiquette'
import { formaterPrix } from '../../utilitaires/formaterPrix'
import {
  etiquettesDuProduit,
  variantePlusEconomique,
  variantesActives,
} from '../../utilitaires/produits'

// Une carte produit : photo, etiquettes, nom, prix (avec ancien prix barre)
function CarteProduit({ produit }) {
  const photos = [...(produit.medias_produit || [])].sort(
    (a, b) => Number(b.principale) - Number(a.principale) || a.ordre - b.ordre
  )
  const photo = photos[0]
  const moinsCher = variantePlusEconomique(produit)
  const plusieursVariantes = variantesActives(produit).length > 1
  const etiquettes = etiquettesDuProduit(produit).slice(0, 2)
  const enRupture = produit.statut === 'rupture'
  const bientot = produit.statut === 'bientot_disponible'

  return (
    <Link to={`/produit/${produit.id}`} className="block h-full">
      <article className="h-full overflow-hidden rounded-2xl bg-white shadow">
        <div className="relative flex aspect-square items-center justify-center bg-gray-100 text-5xl">
          {photo ? (
            <img
              src={photo.url}
              alt={produit.nom}
              loading="lazy"
              className={`h-full w-full object-cover ${enRupture ? 'opacity-50' : ''}`}
            />
          ) : (
            <span aria-hidden="true">🐟</span>
          )}
          {etiquettes.length > 0 && (
            <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
              {etiquettes.map((e) => (
                <Etiquette key={e.cle} etiquette={e} />
              ))}
            </div>
          )}
        </div>

        <div className="p-3">
          <h2 className="font-semibold text-marine">{produit.nom}</h2>
          {produit.description_courte && (
            <p className="mt-1 line-clamp-2 text-sm text-gray-600">{produit.description_courte}</p>
          )}

          {moinsCher && (
            <p className="mt-2">
              {plusieursVariantes && <span className="text-sm text-gray-500">Dès </span>}
              <span className="font-bold text-marine">{formaterPrix(moinsCher.prix_vente)}</span>
              {moinsCher.ancien_prix && (
                <span className="ml-2 text-sm text-gray-400 line-through">
                  {formaterPrix(moinsCher.ancien_prix)}
                </span>
              )}
            </p>
          )}

          {enRupture && <p className="mt-1 text-sm font-semibold text-red-600">Rupture de stock</p>}
          {bientot && <p className="mt-1 text-sm font-semibold text-amber-600">Bientôt disponible</p>}
        </div>
      </article>
    </Link>
  )
}

export default CarteProduit