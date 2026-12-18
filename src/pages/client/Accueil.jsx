import CarteProduit from '../../composants/produit/CarteProduit'
import { useProduits } from '../../crochets/useProduits'

// Page d'accueil : liste des produits (la version complete viendra au jour 5)
function Accueil() {
  const { produits, chargement, erreur } = useProduits()

  return (
    <main className="min-h-dvh bg-sable p-4 pb-28">
      <h1 className="text-center text-3xl font-bold text-marine">Petits Poissons</h1>
      <p className="mb-6 mt-1 text-center text-gray-600">Nos poissons du jour</p>

      {chargement && <p className="text-center text-gray-600">Chargement des produits...</p>}

      {erreur && (
        <p className="rounded-xl bg-red-100 p-3 text-center text-red-700">{erreur}</p>
      )}

      {!chargement && !erreur && produits.length === 0 && (
        <p className="text-center text-gray-600">Aucun produit pour le moment.</p>
      )}

      <div className="grid grid-cols-2 gap-3">
        {produits.map((produit) => (
          <CarteProduit key={produit.id} produit={produit} />
        ))}
      </div>
    </main>
  )
}

export default Accueil