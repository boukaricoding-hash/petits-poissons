// Vrai si "maintenant" est entre debut et fin (chacun est facultatif)
export function estEnCours(debut, fin) {
  const maintenant = Date.now()
  if (debut && new Date(debut).getTime() > maintenant) return false
  if (fin && new Date(fin).getTime() < maintenant) return false
  return true
}
// Date et heure lisibles, par exemple 18 dec., 14:05 (vide si la date est absente ou invalide)
export function formaterDateHeure(valeur) {
  if (!valeur) return ''
  const date = new Date(valeur)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}