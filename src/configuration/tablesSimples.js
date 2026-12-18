import { formaterPrix } from '../utilitaires/formaterPrix.js'

function dateCourte(valeur) {
  return valeur ? new Date(valeur + 'T00:00:00').toLocaleDateString('fr-FR') : ''
}

const CATEGORIES_DEPENSE = [
  { valeur: 'transport', libelle: 'Transport' },
  { valeur: 'glace', libelle: 'Glace' },
  { valeur: 'sacs', libelle: 'Sacs' },
  { valeur: 'credit_telephone', libelle: 'Crédit téléphone' },
  { valeur: 'autre', libelle: 'Autre' },
]

// Une configuration par liste : GestionSimple s'occupe de tout l'affichage.
// type des champs : texte (par defaut), zone, nombre, date, liste, case
export const TABLES_SIMPLES = {
  fournisseurs: {
    table: 'fournisseurs',
    titre: 'Fournisseurs',
    description: 'Vos fournisseurs du marché, avec leur téléphone.',
    ordre: [['nom', true]],
    vide: 'Aucun fournisseur pour le moment.',
    champs: [
      { nom: 'nom', label: 'Nom', requis: true },
      { nom: 'telephone', label: 'Téléphone' },
      { nom: 'lieu', label: 'Lieu (marché, quartier)' },
      { nom: 'notes', label: 'Notes', type: 'zone' },
      { nom: 'actif', label: 'Fournisseur actif', type: 'case' },
    ],
    titreLigne: (l) => l.nom,
    detailLigne: (l) => [l.lieu, l.telephone, l.actif ? '' : 'Inactif'].filter(Boolean).join(' · '),
  },
  achats: {
    table: 'achats',
    titre: 'Achats',
    description: 'Vos achats au marché : quantité, coût et date.',
    ordre: [['date_achat', false]],
    vide: "Aucun achat enregistré pour le moment.",
    champs: [
      { nom: 'description', label: 'Description (ex. sardines, 5 sacs)', requis: true },
      { nom: 'quantite', label: 'Quantité', type: 'nombre', requis: true },
      { nom: 'cout_total', label: 'Coût total (FCFA)', type: 'nombre', requis: true },
      { nom: 'date_achat', label: "Date de l'achat", type: 'date', requis: true },
      { nom: 'notes', label: 'Notes', type: 'zone' },
    ],
    titreLigne: (l) => l.description,
    detailLigne: (l) => `${dateCourte(l.date_achat)} · quantité ${l.quantite} · ${formaterPrix(l.cout_total)}`,
  },
  depenses: {
    table: 'depenses',
    titre: 'Dépenses',
    description: 'Transport, glace, sacs, crédit téléphone : pour connaître le bénéfice réel.',
    ordre: [['date_depense', false]],
    vide: 'Aucune dépense enregistrée pour le moment.',
    champs: [
      { nom: 'categorie', label: 'Catégorie', type: 'liste', options: CATEGORIES_DEPENSE, defaut: 'autre', requis: true },
      { nom: 'libelle', label: 'Libellé', requis: true },
      { nom: 'montant', label: 'Montant (FCFA)', type: 'nombre', requis: true },
      { nom: 'date_depense', label: 'Date', type: 'date', requis: true },
      { nom: 'notes', label: 'Notes', type: 'zone' },
    ],
    titreLigne: (l) => l.libelle,
    detailLigne: (l) => {
      const categorie = CATEGORIES_DEPENSE.find((c) => c.valeur === l.categorie)?.libelle ?? l.categorie
      return `${dateCourte(l.date_depense)} · ${categorie} · ${formaterPrix(l.montant)}`
    },
  },
  faq: {
    table: 'faq',
    titre: 'Questions fréquentes',
    description: 'Les questions et réponses affichées aux clients.',
    ordre: [['ordre', true]],
    vide: 'Aucune question pour le moment.',
    champs: [
      { nom: 'question', label: 'Question', requis: true },
      { nom: 'reponse', label: 'Réponse', type: 'zone', requis: true },
      { nom: 'ordre', label: "Ordre d'affichage", type: 'nombre', defaut: 0 },
      { nom: 'actif', label: 'Affichée aux clients', type: 'case' },
    ],
    titreLigne: (l) => l.question,
    detailLigne: (l) => (l.actif ? `Ordre ${l.ordre}` : 'Masquée'),
  },
  pages_legales: {
    table: 'pages_legales',
    titre: 'Conditions et pages légales',
    description: "Conditions d'achat et de livraison affichées aux clients.",
    ordre: [['titre', true]],
    vide: 'Aucune page pour le moment.',
    champs: [
      { nom: 'titre', label: 'Titre', requis: true },
      { nom: 'slug', label: "Nom court dans l'adresse (sans espaces)", requis: true },
      { nom: 'contenu', label: 'Contenu (une ligne par paragraphe)', type: 'zone', requis: true },
      { nom: 'actif', label: 'Page visible', type: 'case' },
    ],
    titreLigne: (l) => l.titre,
    detailLigne: (l) => `/infos/${l.slug}${l.actif ? '' : ' · masquée'}`,
  },
}