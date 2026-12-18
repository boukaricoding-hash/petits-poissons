// Identifiant court et unique (sert aux noms de fichiers et aux cles React).
// Fonctionne meme sur http:// (test sur telephone), contrairement a crypto.randomUUID.
export function identifiantUnique() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
}