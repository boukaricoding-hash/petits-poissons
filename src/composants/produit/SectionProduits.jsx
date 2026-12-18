import { Link } from 'react-router-dom'
import CarteProduit from './CarteProduit'

export default function SectionProduits({ titre, produits, vers }) {
  if (produits.length === 0) return null
  return (
    <section className="mt-6">
      <div className="mb-2 flex items-baseline justify-between px-4">
        <h2 className="text-lg font-bold text-marine">{titre}</h2>
        {vers && (
          <Link to={vers} className="text-sm font-semibold text-marine-clair">
            Voir tout
          </Link>
        )}
      </div>
      <div className="flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {produits.map((produit) => (
          <div key={produit.id} className="w-40 shrink-0 snap-start">
            <CarteProduit produit={produit} />
          </div>
        ))}
      </div>
    </section>
  )
}