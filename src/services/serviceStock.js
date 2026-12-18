import { clientSupabase } from './clientSupabase'

// Une relation plusieurs-pour-un peut revenir en objet ou en tableau
function premier(valeur) {
  if (Array.isArray(valeur)) return valeur[0] ?? null
  return valeur ?? null
}

// Tous les formats avec leur stock, tries par produit
export async function chargerStockVendeur() {
  const { data, error } = await clientSupabase
    .from('variantes')
    .select('id, nom, stock, actif, produits ( id, nom, statut )')
  if (error) {
    console.error('Stock impossible a charger :', error.message)
    throw new Error('Impossible de charger le stock.')
  }
  return data
    .map((v) => {
      const produit = premier(v.produits)
      return {
        id: v.id,
        variante: v.nom,
        stock: v.stock,
        actif: v.actif,
        produit: produit?.nom ?? 'Produit supprimé',
        statut: produit?.statut ?? '',
      }
    })
    .sort((a, b) => a.produit.localeCompare(b.produit, 'fr') || a.variante.localeCompare(b.variante, 'fr'))
}

// Les derniers mouvements d'un format
export async function chargerMouvements(varianteId) {
  const { data, error } = await clientSupabase
    .from('mouvements_stock')
    .select('id, type, quantite, motif, cree_le')
    .eq('variante_id', varianteId)
    .order('cree_le', { ascending: false })
    .limit(8)
  if (error) {
    console.error('Mouvements impossibles a charger :', error.message)
    throw new Error('Impossible de charger l’historique.')
  }
  return data
}

// type : entree, perte ou correction (voir la fonction SQL ajuster_stock)
export async function ajusterStock({ varianteId, type, quantite, motif = '' }) {
  const { data, error } = await clientSupabase.rpc('ajuster_stock', {
    p_variante_id: varianteId,
    p_type: type,
    p_quantite: quantite,
    p_motif: motif.trim() || null,
  })
  if (error) {
    if (error.code === 'P0001') throw new Error(error.message)
    console.error('Ajustement du stock impossible :', error.message)
    throw new Error('Action impossible pour le moment. Vérifiez votre connexion et réessayez.')
  }
  return data
}