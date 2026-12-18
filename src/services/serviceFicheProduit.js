import { clientSupabase } from './clientSupabase'

// Un produit avec tout son detail (variantes, paliers, medias, caracteristiques)
export async function chargerProduit(id) {
  const { data, error } = await clientSupabase
    .from('produits')
    .select(`
      id, nom, description_courte, description_longue, origine, statut, categorie_id,
      vedette, nouveau, nouveau_venu, en_promotion, meilleure_vente, prioritaire,
      disponible_a_partir_de, disponible_jusqua,
      variantes (
        id, nom, prix_vente, ancien_prix, poids_grammes, stock,
        quantite_minimale, quantite_maximale, ordre, actif,
        paliers_prix ( id, quantite_a_partir_de, prix_unitaire )
      ),
      medias_produit ( id, type, url, miniature_url, principale, ordre, texte_alternatif ),
      attributs_produit ( id, nom, valeur ),
      etiquettes_produit ( debut, fin, etiquettes ( id, nom, couleur, ordre, actif ) )
    `)
    .eq('id', id)
    .maybeSingle()

  if (error) {
    // Adresse avec un identifiant invalide : on la traite comme "produit introuvable"
    if (error.code === '22P02') return null
    throw new Error('Impossible de charger ce produit : ' + error.message)
  }
  if (!data || data.statut === 'brouillon' || data.statut === 'archive') return null
  return data
}
