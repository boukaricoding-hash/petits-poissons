// Statuts d'une commande : textes, couleurs et etapes (un seul endroit pour tout le site)
// Les valeurs (en_attente, paiement_confirme...) sont celles de la base de donnees.

export const STATUTS_COMMANDE = {
  en_attente: {
    libelle: 'En attente',
    classes: 'bg-amber-100 text-amber-800',
  },
  paiement_confirme: {
    libelle: 'Paiement confirmé',
    classes: 'bg-sky-100 text-sky-800',
  },
  en_preparation: {
    libelle: 'En préparation',
    classes: 'bg-indigo-100 text-indigo-800',
  },
  en_livraison: {
    libelle: 'En livraison',
    classes: 'bg-violet-100 text-violet-800',
  },
  livree: {
    libelle: 'Livrée',
    classes: 'bg-emerald-100 text-emerald-800',
  },
  annulee: {
    libelle: 'Annulée',
    classes: 'bg-red-100 text-red-800',
  },
}

const STATUT_INCONNU = {
  libelle: 'Statut inconnu',
  classes: 'bg-slate-100 text-slate-700',
}

// Libelle et couleurs d'un statut (jamais d'erreur, meme pour une valeur inattendue)
export function infosStatut(statut) {
  return STATUTS_COMMANDE[statut] ?? STATUT_INCONNU
}

// Action a proposer au vendeur selon le statut actuel.
// type 'paiement' : confirmer le paiement (fonction confirmer_paiement)
// type 'statut'   : passer a l'etape statutCible (fonction changer_statut_commande)
const ACTIONS_SUIVANTES = {
  en_attente: { type: 'paiement', libelle: 'Confirmer le paiement' },
  paiement_confirme: {
    type: 'statut',
    statutCible: 'en_preparation',
    libelle: 'Passer en préparation',
  },
  en_preparation: {
    type: 'statut',
    statutCible: 'en_livraison',
    libelle: 'Passer en livraison',
  },
  en_livraison: {
    type: 'statut',
    statutCible: 'livree',
    libelle: 'Marquer comme livrée',
  },
}

// Renvoie null quand la commande est terminee (livree ou annulee)
export function actionSuivante(statut) {
  return ACTIONS_SUIVANTES[statut] ?? null
}

// Une commande livree ou deja annulee ne peut plus etre annulee
export function estAnnulable(statut) {
  return Boolean(STATUTS_COMMANDE[statut]) && statut !== 'livree' && statut !== 'annulee'
}

// Boutons de filtre de la liste des commandes ('' = toutes)
export const LISTE_FILTRES = [
  { valeur: '', libelle: 'Toutes' },
  { valeur: 'en_attente', libelle: STATUTS_COMMANDE.en_attente.libelle },
  { valeur: 'paiement_confirme', libelle: STATUTS_COMMANDE.paiement_confirme.libelle },
  { valeur: 'en_preparation', libelle: STATUTS_COMMANDE.en_preparation.libelle },
  { valeur: 'en_livraison', libelle: STATUTS_COMMANDE.en_livraison.libelle },
  { valeur: 'livree', libelle: STATUTS_COMMANDE.livree.libelle },
  { valeur: 'annulee', libelle: STATUTS_COMMANDE.annulee.libelle },
]

export const LIBELLES_MODE_PAIEMENT = {
  especes: 'Espèces',
  mobile_money: 'Mobile money',
}

export const LIBELLES_ETAT_PAIEMENT = {
  en_attente: 'Non payé',
  paye: 'Payé',
  rembourse: 'Remboursé',
}