import { clientSupabase } from './clientSupabase'
import { EVENEMENT_FAVORIS } from './serviceFavoris'

// Les produits favoris du client connecte (les regles d'acces limitent aux siens)
export async function listerMesFavoris() {
  const { data, error } = await clientSupabase
    .from('favoris')
    .select(
      'produit_id, produits(id, nom, description_courte, variantes(prix_vente, actif), medias_produit(url, miniature_url, principale, type))',
    )
  if (error) {
    console.error('Favoris impossibles a charger :', error.message)
    throw new Error('Impossible de charger vos favoris.')
  }
  return (data ?? [])
    .filter((f) => f.produits)
    .map((f) => {
      const p = f.produits
      const prix = (p.variantes ?? []).filter((v) => v.actif).map((v) => Number(v.prix_vente))
      const images = (p.medias_produit ?? []).filter((m) => m.type === 'image')
      const image = images.find((m) => m.principale) ?? images[0] ?? null
      return {
        id: p.id,
        nom: p.nom,
        description: p.description_courte,
        prixMin: prix.length > 0 ? Math.min(...prix) : null,
        image: image ? image.miniature_url || image.url : null,
      }
    })
}

export async function retirerFavori(produitId) {
  const { error } = await clientSupabase.from('favoris').delete().eq('produit_id', produitId)
  if (error) {
    console.error('Retrait du favori impossible :', error.message)
    throw new Error('Impossible de retirer ce favori. Réessayez.')
  }
  window.dispatchEvent(new Event(EVENEMENT_FAVORIS))
}