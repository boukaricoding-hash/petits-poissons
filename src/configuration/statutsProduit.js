// Statuts d'un produit : textes, couleurs et explications.
// Les valeurs (brouillon, publie...) sont celles de la base de donnees.

export const STATUTS_PRODUIT = {
  brouillon: {
    libelle: 'Brouillon',
    classes: 'bg-slate-100 text-slate-700',
    aide: 'Invisible pour les clients.',
  },
  publie: {
    libelle: 'Publié',
    classes: 'bg-emerald-100 text-emerald-800',
    aide: 'Visible et commandable (selon le stock).',
  },
  rupture: {
    libelle: 'Rupture',
    classes: 'bg-red-100 text-red-800',
    aide: 'Visible mais impossible à commander.',
  },
  bientot_disponible: {
    libelle: 'Bientôt disponible',
    classes: 'bg-amber-100 text-amber-800',
    aide: 'Visible mais impossible à commander pour le moment.',
  },
  archive: {
    libelle: 'Archivé',
    classes: 'bg-slate-200 text-slate-600',
    aide: 'Retiré du catalogue ; reste dans les anciennes commandes.',
  },
}

export const LISTE_STATUTS_PRODUIT = Object.entries(STATUTS_PRODUIT).map(([valeur, infos]) => ({
  valeur,
  ...infos,
}))

export function infosStatutProduit(statut) {
  return STATUTS_PRODUIT[statut] ?? { libelle: statut, classes: 'bg-slate-100 text-slate-700', aide: '' }
}