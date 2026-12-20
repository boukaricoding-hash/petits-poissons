import { clientSupabase } from './clientSupabase'

// Lit les produits visibles par le client (les regles d'acces de la base
// cachent deja les brouillons et le prix d'achat).
export async function chargerProduits() {
  const { data, error } = await clientSupabase
    .from('produits')
    .select(`
      id, nom, description_courte, mots_cles, statut, categorie_id,
      vedette, nouveau, nouveau_venu, en_promotion, meilleure_vente,
      prioritaire, rang_priorite, nombre_ventes, cree_le,
      disponible_a_partir_de, disponible_jusqua,
      variantes ( id, nom, prix_vente, ancien_prix, stock, quantite_minimale, quantite_maximale, ordre, actif ),
      medias_produit ( url, principale, ordre ),
      etiquettes_produit ( debut, fin, etiquettes ( id, nom, couleur, ordre, actif ) )
    `)
    .order('prioritaire', { ascending: false })
    .order('rang_priorite', { ascending: true })
    .order('nom', { ascending: true })

  if (error) {
    throw new Error('Impossible de charger les produits : ' + error.message)
  }
  // Securite supplementaire : on n'affiche jamais brouillons ni archives
  return data.filter((p) => p.statut !== 'brouillon' && p.statut !== 'archive')
}