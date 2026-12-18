// Vrai si "maintenant" est entre debut et fin (chacun est facultatif)
export function estEnCours(debut, fin) {
  const maintenant = Date.now()
  if (debut && new Date(debut).getTime() > maintenant) return false
  if (fin && new Date(fin).getTime() < maintenant) return false
  return true
}