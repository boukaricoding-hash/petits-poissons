export function paliersTries(variante) {
  return [...(variante.paliers_prix || [])].sort(
    (a, b) => a.quantite_a_partir_de - b.quantite_a_partir_de
  )
}

// Prix unitaire selon la quantite (prix degressifs) : le dernier palier atteint gagne
export function prixUnitairePourQuantite(variante, quantite) {
  let prix = Number(variante.prix_vente)
  for (const palier of paliersTries(variante)) {
    if (quantite >= palier.quantite_a_partir_de) prix = Number(palier.prix_unitaire)
  }
  return prix
}
