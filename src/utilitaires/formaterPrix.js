// Affiche un montant en francs CFA : 1800 devient "1 800 FCFA"
export function formaterPrix(montant) {
  const nombre = Number(montant) || 0
  return nombre.toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' FCFA'
}