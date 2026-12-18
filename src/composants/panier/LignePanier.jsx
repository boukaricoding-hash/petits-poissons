import { Link } from 'react-router-dom'
import { formaterPrix } from '../../utilitaires/formaterPrix'

function photoDe(produit) {
  const images = [...(produit?.medias_produit || [])].filter((m) => m.type === 'image')
  images.sort((a, b) => Number(b.principale) - Number(a.principale) || a.ordre - b.ordre)
  return images[0]?.url ?? null
}

// Une ligne du panier : photo, nom, quantite, total, bouton retirer
export default function LignePanier({ ligne, onChanger, onRetirer }) {
  const { variante, produit, quantite, probleme } = ligne
  const minimum = variante?.quantite_minimale ?? 1
  const maximum = variante ? Math.min(variante.quantite_maximale ?? Infinity, variante.stock) : 1
  const photo = photoDe(produit)

  return (
    <li className={`rounded-xl bg-white p-3 ${probleme ? 'ring-2 ring-red-300' : ''}`}>
      <div className="flex gap-3">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-3xl">
          {photo ? (
            <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <span aria-hidden="true">🐟</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          {produit ? (
            <Link to={`/produit/${produit.id}`} className="font-semibold text-marine">
              {produit.nom}
            </Link>
          ) : (
            <p className="font-semibold text-gray-700">Produit indisponible</p>
          )}
          {variante && (
            <p className="text-sm text-gray-600">
              {variante.nom} · {formaterPrix(ligne.prixUnitaire)}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onRetirer}
          aria-label="Retirer du panier"
          className="size-11 shrink-0 text-2xl leading-none text-gray-400"
        >
          ×
        </button>
      </div>

      {probleme && <p className="mt-2 text-sm font-medium text-red-600">{probleme}</p>}

      {variante && (
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onChanger(-1)}
              disabled={quantite <= minimum}
              aria-label="Diminuer la quantité"
              className="flex size-11 items-center justify-center rounded-full border border-gray-300 text-2xl disabled:opacity-40"
            >
              −
            </button>
            <span className="w-8 text-center text-lg font-bold" aria-live="polite">
              {quantite}
            </span>
            <button
              type="button"
              onClick={() => onChanger(1)}
              disabled={quantite >= maximum}
              aria-label="Augmenter la quantité"
              className="flex size-11 items-center justify-center rounded-full border border-gray-300 text-2xl disabled:opacity-40"
            >
              +
            </button>
          </div>
          <p className="text-lg font-bold text-marine">{formaterPrix(ligne.total)}</p>
        </div>
      )}
    </li>
  )
}
