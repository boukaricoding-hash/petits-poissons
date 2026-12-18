import { depuisChampDate, versChampDate } from './champsDate.js'
import { identifiantUnique } from './identifiants.js'

// Etat du formulaire produit : tout est du texte (champs de saisie),
// la conversion en nombres se fait a l'enregistrement.

export function varianteVide() {
  return {
    cle: identifiantUnique(),
    id: null,
    nom: '',
    prix_vente: '',
    ancien_prix: '',
    prix_achat: '',
    poids_grammes: '',
    stock: '0',
    quantite_minimale: '1',
    quantite_maximale: '',
    actif: true,
    paliers: [],
  }
}

export function palierVide() {
  return { cle: identifiantUnique(), quantite_a_partir_de: '', prix_unitaire: '' }
}

export function attributVide() {
  return { cle: identifiantUnique(), nom: '', valeur: '' }
}

export function formulaireVide() {
  return {
    id: null,
    nom: '',
    description_courte: '',
    description_longue: '',
    categorie_id: '',
    origine: '',
    mots_cles: '',
    vedette: false,
    nouveau: false,
    nouveau_venu: false,
    prioritaire: false,
    rang_priorite: '0',
    en_promotion: false,
    meilleure_vente: false,
    statut: 'brouillon',
    disponible_a_partir_de: '',
    disponible_jusqua: '',
    variantes: [varianteVide()],
    attributs: [],
    etiquettes: {},
    collections: [],
  }
}

const texte = (v) => (v == null ? '' : String(v))

// Produit de la base -> etat du formulaire
export function produitVersFormulaire(p) {
  const variantes = [...(p.variantes || [])]
    .sort((a, b) => a.ordre - b.ordre)
    .map((v) => {
      const cout = Array.isArray(v.couts_variantes) ? v.couts_variantes[0] : v.couts_variantes
      return {
        cle: v.id,
        id: v.id,
        nom: texte(v.nom),
        prix_vente: texte(v.prix_vente),
        ancien_prix: texte(v.ancien_prix),
        prix_achat: cout ? texte(cout.prix_achat) : '',
        poids_grammes: texte(v.poids_grammes),
        stock: texte(v.stock),
        quantite_minimale: texte(v.quantite_minimale),
        quantite_maximale: texte(v.quantite_maximale),
        actif: v.actif !== false,
        paliers: [...(v.paliers_prix || [])]
          .sort((a, b) => a.quantite_a_partir_de - b.quantite_a_partir_de)
          .map((pal) => ({
            cle: pal.id,
            quantite_a_partir_de: texte(pal.quantite_a_partir_de),
            prix_unitaire: texte(pal.prix_unitaire),
          })),
      }
    })

  const etiquettes = {}
  for (const e of p.etiquettes_produit || []) {
    etiquettes[e.etiquette_id] = { debut: versChampDate(e.debut), fin: versChampDate(e.fin) }
  }

  return {
    id: p.id,
    nom: texte(p.nom),
    description_courte: texte(p.description_courte),
    description_longue: texte(p.description_longue),
    categorie_id: texte(p.categorie_id),
    origine: texte(p.origine),
    mots_cles: (p.mots_cles || []).join(', '),
    vedette: Boolean(p.vedette),
    nouveau: Boolean(p.nouveau),
    nouveau_venu: Boolean(p.nouveau_venu),
    prioritaire: Boolean(p.prioritaire),
    rang_priorite: texte(p.rang_priorite ?? 0),
    en_promotion: Boolean(p.en_promotion),
    meilleure_vente: Boolean(p.meilleure_vente),
    statut: p.statut,
    disponible_a_partir_de: versChampDate(p.disponible_a_partir_de),
    disponible_jusqua: versChampDate(p.disponible_jusqua),
    variantes,
    attributs: (p.attributs_produit || []).map((a) => ({
      cle: a.id,
      nom: texte(a.nom),
      valeur: texte(a.valeur),
    })),
    etiquettes,
    collections: (p.collections_produits || []).map((c) => c.collection_id),
  }
}

// "" -> null ; "12,5" -> 12.5 ; texte invalide -> NaN
function nombre(valeur) {
  const t = String(valeur ?? '').trim().replace(',', '.')
  if (t === '') return null
  const n = Number(t)
  return Number.isFinite(n) ? n : Number.NaN
}

function mauvais(n, { entier = false, minimum = 0 } = {}) {
  if (n === null) return false
  if (Number.isNaN(n) || n < minimum) return true
  return entier && !Number.isInteger(n)
}

// Renvoie la liste des problemes (vide = formulaire correct)
export function validerFormulaire(f) {
  const e = []
  if (f.nom.trim().length < 2) e.push('Indiquez le nom du produit.')

  if (f.statut === 'publie' && !f.variantes.some((v) => v.actif)) {
    e.push('Ajoutez au moins un format actif pour publier le produit.')
  }
  if (mauvais(nombre(f.rang_priorite), { entier: true })) {
    e.push('Le rang de priorité doit être un nombre entier.')
  }
  if (
    f.disponible_a_partir_de &&
    f.disponible_jusqua &&
    new Date(f.disponible_jusqua) <= new Date(f.disponible_a_partir_de)
  ) {
    e.push('La date de fin de disponibilité doit être après la date de début.')
  }

  f.variantes.forEach((v, i) => {
    const lib = `Format ${i + 1}${v.nom.trim() ? ` (${v.nom.trim()})` : ''}`
    if (!v.nom.trim()) e.push(`${lib} : indiquez un nom (tas, sachet, kg…).`)

    const prix = nombre(v.prix_vente)
    if (prix === null || mauvais(prix)) e.push(`${lib} : prix de vente invalide.`)
    if (mauvais(nombre(v.ancien_prix))) e.push(`${lib} : ancien prix invalide.`)
    if (mauvais(nombre(v.prix_achat))) e.push(`${lib} : prix d’achat invalide.`)
    if (mauvais(nombre(v.poids_grammes), { entier: true })) e.push(`${lib} : poids invalide.`)
    if (!v.id && mauvais(nombre(v.stock), { entier: true })) e.push(`${lib} : stock initial invalide.`)

    const min = nombre(v.quantite_minimale)
    if (min === null || mauvais(min, { entier: true, minimum: 1 })) {
      e.push(`${lib} : la quantité minimale doit être un entier d’au moins 1.`)
    }
    const max = nombre(v.quantite_maximale)
    if (mauvais(max, { entier: true, minimum: 1 })) {
      e.push(`${lib} : la quantité maximale doit être un entier d’au moins 1.`)
    } else if (max !== null && min !== null && !Number.isNaN(min) && max < min) {
      e.push(`${lib} : la quantité maximale est plus petite que la minimale.`)
    }

    v.paliers.forEach((p, k) => {
      const q = nombre(p.quantite_a_partir_de)
      const pu = nombre(p.prix_unitaire)
      if (q === null && pu === null) return
      if (q === null || pu === null) {
        e.push(`${lib}, prix dégressif ${k + 1} : remplissez la quantité ET le prix.`)
        return
      }
      if (mauvais(q, { entier: true, minimum: 2 })) {
        e.push(`${lib}, prix dégressif ${k + 1} : la quantité doit être un entier d’au moins 2.`)
      }
      if (mauvais(pu)) e.push(`${lib}, prix dégressif ${k + 1} : prix invalide.`)
    })
  })

  f.attributs.forEach((a, i) => {
    if (Boolean(a.nom.trim()) !== Boolean(a.valeur.trim())) {
      e.push(`Caractéristique ${i + 1} : remplissez le nom ET la valeur.`)
    }
  })

  for (const d of Object.values(f.etiquettes)) {
    if (d.debut && d.fin && new Date(d.fin) <= new Date(d.debut)) {
      e.push('Étiquette : la date de fin doit être après la date de début.')
      break
    }
  }
  return e
}

// Etat du formulaire -> donnees envoyees a la fonction SQL enregistrer_produit
export function formulaireVersDonnees(f) {
  return {
    id: f.id,
    nom: f.nom.trim(),
    description_courte: f.description_courte.trim(),
    description_longue: f.description_longue.trim(),
    categorie_id: f.categorie_id || null,
    origine: f.origine.trim(),
    mots_cles: f.mots_cles.split(',').map((m) => m.trim()).filter(Boolean),
    vedette: f.vedette,
    nouveau: f.nouveau,
    nouveau_venu: f.nouveau_venu,
    prioritaire: f.prioritaire,
    rang_priorite: nombre(f.rang_priorite) ?? 0,
    en_promotion: f.en_promotion,
    meilleure_vente: f.meilleure_vente,
    statut: f.statut,
    disponible_a_partir_de: depuisChampDate(f.disponible_a_partir_de),
    disponible_jusqua: depuisChampDate(f.disponible_jusqua),
    variantes: f.variantes.map((v) => ({
      id: v.id,
      nom: v.nom.trim(),
      prix_vente: nombre(v.prix_vente),
      ancien_prix: nombre(v.ancien_prix),
      prix_achat: nombre(v.prix_achat),
      poids_grammes: nombre(v.poids_grammes),
      stock: v.id ? null : (nombre(v.stock) ?? 0),
      quantite_minimale: nombre(v.quantite_minimale) ?? 1,
      quantite_maximale: nombre(v.quantite_maximale),
      actif: v.actif,
      paliers: v.paliers
        .filter(
          (p) => String(p.quantite_a_partir_de).trim() !== '' && String(p.prix_unitaire).trim() !== ''
        )
        .map((p) => ({
          quantite_a_partir_de: nombre(p.quantite_a_partir_de),
          prix_unitaire: nombre(p.prix_unitaire),
        })),
    })),
    attributs: f.attributs
      .filter((a) => a.nom.trim() && a.valeur.trim())
      .map((a) => ({ nom: a.nom.trim(), valeur: a.valeur.trim() })),
    etiquettes: Object.entries(f.etiquettes).map(([etiquette_id, d]) => ({
      etiquette_id,
      debut: depuisChampDate(d.debut),
      fin: depuisChampDate(d.fin),
    })),
    collections: f.collections,
  }
}