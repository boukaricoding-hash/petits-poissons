import { clientSupabase } from './clientSupabase'

// Lit les produits visibles par le client (les regles d'acces de la base
// cachent deja les brouillons et le prix d'achat).
// Les produits "prioritaires" passent en premier, selon leur rang.
export async function chargerProduits() {
  const { data, error } = await clientSupabase
    .from('produits')
    .select(`
      id, nom, description_courte, statut, en_promotion, prioritaire, rang_priorite,
      variantes ( id, nom, prix_vente, ancien_prix, stock, ordre ),
      medias_produit ( url, principale, ordre )
    `)
    .order('prioritaire', { ascending: false })
    .order('rang_priorite', { ascending: true })
    .order('nom', { ascending: true })

  if (error) {
    throw new Error("Impossible de charger les produits : " + error.message)
  }
  return data
}