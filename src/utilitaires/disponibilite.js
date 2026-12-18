import { estEnCours } from './dates'

function formaterDate(date) {
  return new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
}

// Le produit peut-il etre commande en ce moment ? (le stock se verifie par variante)
export function etatProduit(produit) {
  if (produit.statut === 'rupture') {
    return { commandable: false, message: 'Ce produit est en rupture de stock.' }
  }
  if (produit.statut === 'bientot_disponible') {
    const quand = produit.disponible_a_partir_de
      ? ` à partir du ${formaterDate(produit.disponible_a_partir_de)}`
      : ''
    return { commandable: false, message: `Bientôt disponible${quand}.` }
  }
  if (!estEnCours(produit.disponible_a_partir_de, produit.disponible_jusqua)) {
    return { commandable: false, message: 'Ce produit n’est pas disponible pour le moment.' }
  }
  return { commandable: true, message: '' }
}

export function texteStock(variante) {
  if (variante.stock <= 0) return { texte: 'Épuisé', classes: 'text-red-600' }
  if (variante.stock <= 5) {
    return { texte: `Plus que ${variante.stock} en stock`, classes: 'text-amber-600' }
  }
  return { texte: 'En stock', classes: 'text-emerald-600' }
}
