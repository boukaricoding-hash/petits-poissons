import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CarrouselBannieres from '../../composants/produit/CarrouselBannieres'
import CarteSquelette from '../../composants/produit/CarteSquelette'
import SectionProduits from '../../composants/produit/SectionProduits'
import { useBannieres } from '../../crochets/useBannieres'
import { useCategories } from '../../crochets/useCategories'
import { useCollections } from '../../crochets/useCollections'
import { useProduits } from '../../crochets/useProduits'
import { trierProduits } from '../../utilitaires/produits'

// Accueil : bannieres, recherche, categories, puis rangees de produits
function Accueil() {
  const { produits, chargement, erreur } = useProduits()
  const { categories } = useCategories()
  const { bannieres } = useBannieres()
  const { collections } = useCollections()
  const navigate = useNavigate()
  const [texte, setTexte] = useState('')

  const racines = categories.filter((c) => !c.categorie_parente_id)
  const ordonnes = trierProduits(produits, 'pertinence')
  const vedettes = ordonnes.filter((p) => p.vedette).slice(0, 8)
  const nouveautes = trierProduits(
    produits.filter((p) => p.nouveau || p.nouveau_venu),
    'nouveautes'
  ).slice(0, 8)
  const promotions = ordonnes.filter((p) => p.en_promotion).slice(0, 8)

  // Produits d'une collection, dans l'ordre choisi par le vendeur
  function produitsDeLaCollection(collection) {
    return [...collection.collections_produits]
      .sort((a, b) => a.ordre - b.ordre)
      .map((lien) => produits.find((p) => p.id === lien.produit_id))
      .filter(Boolean)
  }

  function rechercher(evenement) {
    evenement.preventDefault()
    const q = texte.trim()
    navigate(q ? `/catalogue?q=${encodeURIComponent(q)}` : '/catalogue')
  }

  return (
    <div className="pb-6 pt-4">
      <div className="px-4">
        <p className="text-xl font-bold text-marine">Des petits poissons bien frais, livrés chez vous.</p>
        <form onSubmit={rechercher} className="mt-3">
          <input
            type="search"
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder="Rechercher un poisson…"
            aria-label="Rechercher un poisson"
            className="min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 text-base outline-none focus:border-marine focus:ring-2 focus:ring-marine/30"
          />
        </form>
      </div>

      <CarrouselBannieres bannieres={bannieres} />

      {racines.length > 0 && (
        <div className="mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {racines.map((c) => (
            <Link
              key={c.id}
              to={`/catalogue?cat=${c.id}`}
              className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-medium text-marine shadow-sm"
            >
              {c.nom}
            </Link>
          ))}
        </div>
      )}

      {erreur && (
        <p className="mx-4 mt-4 rounded-xl bg-red-100 p-3 text-center text-red-700">{erreur}</p>
      )}

      {chargement && (
        <div className="mt-6 grid grid-cols-2 gap-3 px-4">
          {[1, 2, 3, 4].map((n) => (
            <CarteSquelette key={n} />
          ))}
        </div>
      )}

      {!chargement && !erreur && produits.length === 0 && (
        <p className="mt-8 text-center text-gray-600">Aucun produit pour le moment.</p>
      )}

      {!chargement && !erreur && (
        <>
          {collections.map((c) => (
            <SectionProduits
              key={c.id}
              titre={c.nom}
              produits={produitsDeLaCollection(c).slice(0, 8)}
              vers={`/catalogue?collection=${c.id}`}
            />
          ))}
          <SectionProduits titre="À la une" produits={vedettes} vers="/catalogue?etiquette=vedette" />
          <SectionProduits titre="Nouveautés" produits={nouveautes} vers="/catalogue?tri=nouveautes" />
          <SectionProduits titre="Promotions" produits={promotions} vers="/catalogue?etiquette=promotion" />
          <SectionProduits titre="Tous nos poissons" produits={ordonnes.slice(0, 8)} vers="/catalogue" />
        </>
      )}
    </div>
  )
}

export default Accueil