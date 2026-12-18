const deux = (n) => String(n).padStart(2, '0')

// Date ISO de la base -> valeur d'un champ <input type="datetime-local">
export function versChampDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}T${deux(d.getHours())}:${deux(d.getMinutes())}`
}

// Valeur d'un champ datetime-local -> date ISO pour la base (null si vide)
export function depuisChampDate(valeur) {
  if (!valeur) return null
  const d = new Date(valeur)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}