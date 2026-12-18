const DOMAINE_TECHNIQUE = 'clients.petitspoissons.app'
export const LONGUEUR_MINIMALE_MOT_DE_PASSE = 6

// Transforme la saisie en numéro complet (+228XXXXXXXX), ou null si invalide.
export function normaliserTelephone(saisie) {
  let chiffres = String(saisie ?? '').replace(/\D/g, '')
  if (chiffres.startsWith('00228')) chiffres = chiffres.slice(5)
  else if (chiffres.length === 11 && chiffres.startsWith('228')) chiffres = chiffres.slice(3)
  return chiffres.length === 8 ? `+228${chiffres}` : null
}

// +22890123456 -> 22890123456@clients.petitspoissons.app (jamais montrée au client)
export function telephoneVersEmail(telephone) {
  return `${telephone.replace('+', '')}@${DOMAINE_TECHNIQUE}`
}

export function validerNom(nom) {
  return String(nom ?? '').trim().length >= 2
}

// +22890123456 -> +228 90 12 34 56
export function afficherTelephone(telephone) {
  const m = /^\+228(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(telephone ?? '')
  return m ? `+228 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : (telephone ?? '')
}