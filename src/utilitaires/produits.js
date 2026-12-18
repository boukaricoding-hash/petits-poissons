import { estEnCours } from './dates'

// Etiquettes automatiques, deduites des cases du produit.
// Les classes sont ecrites en entier pour que Tailwind les detecte.
export const ETIQUETTES = [
  { cle: 'promotion', libelle: 'Promotion', test: (p) => p.en_promotion, classes: 'bg-red-600 text-white' },
  { cle: 'nouveau', libelle: 'Nouveau', test: (p) => p.nouveau, classes: 'bg-emerald-600 text-white' },
  { cle: 'nouveau_venu', libelle: 'Nouveau venu', test: (p) => p.nouveau_venu, classes: 'bg-sky-600 text-white' },
  { cle: 'vedette', libelle: 'Vedette', test: (p) => p.vedette, classes: 'bg-amber-500 text-white' },
  { cle: 'prioritaire', libelle: 'Priorité', test: (p) => p.prioritaire, classes: 'bg-violet-600 text-white' },
  { cle: 'meilleure_vente', libelle: 'Meilleure vente', test: (p) => p.meilleure_vente, classes: 'bg-orange-600 text-white' },
]

// "Sardines Fraîches" -> "sardines fraiches" (recherche sans accents ni majuscules)
export function normaliserTexte(texte) {
  return String(texte ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

// Etiquettes inventees par le vendeur (table etiquettes), si la periode est en cours
export function etiquettesPersonnalisees(produit) {
  return (produit.etiquettes_produit || [])
    .filter((ep) => ep.etiquettes?.actif && estEnCours(ep.debut, ep.fin))
    .map((ep) => ep.etiquettes)
    .sort((a, b) => a.ordre - b.ordre)
    .map((e) => ({ cle: `perso-${e.id}`, libelle: e.nom, couleur: e.couleur }))
}

// Toutes les etiquettes (sert aux filtres)
export function toutesEtiquettes(produit) {
  return [...etiquettesPersonnalisees(produit), ...ETIQUETTES.filter((e) => e.test(produit))]
}

// Etiquettes affichables : sans doublon de nom
export function etiquettesDuProduit(produit) {
  const vues = new Set()
  return toutesEtiquettes(produit).filter((e) => {
    const nom = normaliserTexte(e.libelle)
    if (vues.has(nom)) return false
    vues.add(nom)
    return true
  })
}

// Liste des etiquettes proposees dans le filtre du catalogue
export function optionsEtiquettes(produits) {
  const options = ETIQUETTES.map((e) => ({ cle: e.cle, libelle: e.libelle }))
  const connus = new Set(options.map((o) => normaliserTexte(o.libelle)))
  produits.forEach((p) => {
    etiquettesPersonnalisees(p).forEach((e) => {
      const nom = normaliserTexte(e.libelle)
      if (!connus.has(nom)) {
        connus.add(nom)
        options.push({ cle: e.cle, libelle: e.libelle })
      }
    })
  })
  return options
}

export function correspondALaRecherche(produit, texte) {
  const mots = normaliserTexte(texte).split(/\s+/).filter(Boolean)
  if (mots.length === 0) return true
  const contenu = normaliserTexte(
    [produit.nom, produit.description_courte, ...(produit.mots_cles || [])].join(' ')
  )
  return mots.every((mot) => contenu.includes(mot))
}

export function variantesActives(produit) {
  return [...(produit.variantes || [])]
    .filter((v) => v.actif !== false)
    .sort((a, b) => a.ordre - b.ordre)
}

export function variantePlusEconomique(produit) {
  return variantesActives(produit).reduce(
    (min, v) => (min === null || Number(v.prix_vente) < Number(min.prix_vente) ? v : min),
    null
  )
}

export function prixMinimum(produit) {
  const v = variantePlusEconomique(produit)
  return v ? Number(v.prix_vente) : null
}

const PRIX_INCONNU = Number.MAX_SAFE_INTEGER

// Produits "priorite" d'abord, selon leur rang, puis par nom
function parPertinence(a, b) {
  if (a.prioritaire !== b.prioritaire) return Number(b.prioritaire) - Number(a.prioritaire)
  if (a.prioritaire && a.rang_priorite !== b.rang_priorite) return a.rang_priorite - b.rang_priorite
  return a.nom.localeCompare(b.nom, 'fr')
}

export function trierProduits(produits, tri) {
  const copie = [...produits]
  switch (tri) {
    case 'nouveautes':
      return copie.sort((a, b) => new Date(b.cree_le) - new Date(a.cree_le))
    case 'prix_asc':
      return copie.sort((a, b) => (prixMinimum(a) ?? PRIX_INCONNU) - (prixMinimum(b) ?? PRIX_INCONNU))
    case 'prix_desc':
      return copie.sort((a, b) => (prixMinimum(b) ?? -1) - (prixMinimum(a) ?? -1))
    case 'populaire':
      return copie.sort((a, b) => b.nombre_ventes - a.nombre_ventes || parPertinence(a, b))
    default:
      return copie.sort(parPertinence)
  }
}