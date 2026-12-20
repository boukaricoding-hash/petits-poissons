import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CarrouselBannieres from '../../composants/produit/CarrouselBannieres'
import CarteSquelette from '../../composants/produit/CarteSquelette'
import SectionCategories from '../../composants/produit/SectionCategories'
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
        {/* Recherche : pas de cadre, juste un trait fin dessous et la loupe au bout */}
        <form
          onSubmit={rechercher}
          className="flex items-center gap-2 border-b border-nuit/20 pb-1.5 transition-colors focus-within:border-nuit"
        >
          <input
            type="search"
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder="Rechercher un poisson…"
            aria-label="Rechercher un poisson"
            className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-nuit outline-none placeholder:text-[#566685] [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="submit"
            aria-label="Lancer la recherche"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-nuit text-white transition-transform active:scale-95"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="6.5" />
              <path d="m20 20-4.2-4.2" />
            </svg>
          </button>
        </form>
      </div>

      <CarrouselBannieres bannieres={bannieres} />

      <SectionCategories categories={racines} />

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
        </>
      )}
    </div>
  )
}

export default Accueil