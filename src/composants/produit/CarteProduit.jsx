import { formaterPrix } from '../../utilitaires/formaterPrix'

// Une carte produit : photo, nom, prix (avec ancien prix barre si promotion)
function CarteProduit({ produit }) {
  const variantes = [...(produit.variantes || [])].sort((a, b) => a.ordre - b.ordre)
  const photos = [...(produit.medias_produit || [])].sort(
    (a, b) => Number(b.principale) - Number(a.principale) || a.ordre - b.ordre
  )
  const photo = photos[0]

  // On affiche le prix le plus bas, avec son ancien prix s'il y en a un
  const moinsCher = variantes.reduce(
    (min, v) => (min === null || Number(v.prix_vente) < Number(min.prix_vente) ? v : min),
    null
  )
  const enRupture = produit.statut === 'rupture'

  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow">
      <div className="flex aspect-square items-center justify-center bg-gray-100 text-5xl">
        {photo ? (
          <img
            src={photo.url}
            alt={produit.nom}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <span aria-hidden="true">🐟</span>
        )}
      </div>

      <div className="p-3">
        <h2 className="font-semibold text-marine">{produit.nom}</h2>
        {produit.description_courte && (
          <p className="mt-1 text-sm text-gray-600">{produit.description_courte}</p>
        )}

        {moinsCher && (
          <p className="mt-2">
            {variantes.length > 1 && <span className="text-sm text-gray-500">Dès </span>}
            <span className="font-bold text-marine">{formaterPrix(moinsCher.prix_vente)}</span>
            {moinsCher.ancien_prix && (
              <span className="ml-2 text-sm text-gray-400 line-through">
                {formaterPrix(moinsCher.ancien_prix)}
              </span>
            )}
          </p>
        )}

        {enRupture && <p className="mt-1 text-sm font-semibold text-red-600">Rupture de stock</p>}
      </div>
    </article>
  )
}

export default CarteProduit