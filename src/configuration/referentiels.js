import { formaterPrix } from '../utilitaires/formaterPrix.js'

// Les listes simples gerees par le vendeur (une seule page les affiche toutes).
// Chaque champ : cle (colonne), label, type (text, textarea, number, checkbox, color,
// select, datetime, time, image), requis, defaut, aide, valider, options.

const ORDRE = {
  cle: 'ordre',
  label: 'Ordre d’affichage',
  type: 'number',
  defaut: '0',
  aide: 'Plus le nombre est petit, plus l’élément apparaît tôt.',
}

const ACTIF = { cle: 'actif', label: 'Visible par les clients', type: 'checkbox' }

const messageLien = 'Le lien doit commencer par / (page de l’application) ou par https://.'
const verifierLien = (v) =>
  !v || (v.startsWith('/') && !v.startsWith('//')) || v.startsWith('https://') ? '' : messageLien

export const REFERENTIELS = {
  categories: {
    titre: 'Catégories',
    description: 'Les rayons du catalogue et leurs sous-rayons.',
    table: 'categories',
    ordre: [['ordre', true], ['nom', true]],
    dossierImages: 'categories',
    libelleAjout: 'Ajouter une catégorie',
    titreLigne: (l) => l.nom,
    detailLigne: (l, lignes) => {
      const parent = lignes.find((p) => p.id === l.categorie_parente_id)
      return parent ? `Sous-catégorie de ${parent.nom}` : l.description || 'Rayon principal'
    },
    champs: [
      { cle: 'nom', label: 'Nom', type: 'text', requis: true },
      { cle: 'description', label: 'Description (facultatif)', type: 'textarea' },
      {
        cle: 'categorie_parente_id',
        label: 'Rayon parent',
        type: 'select',
        options: (lignes, ligne) => [
          { valeur: '', libelle: 'Aucun (rayon principal)' },
          ...lignes
            .filter((l) => !l.categorie_parente_id && l.id !== ligne?.id)
            .map((l) => ({ valeur: l.id, libelle: l.nom })),
        ],
      },
      { cle: 'image_url', label: 'Image (facultatif)', type: 'image' },
      ORDRE,
      ACTIF,
    ],
  },

  etiquettes: {
    titre: 'Étiquettes',
    description: 'Nouveau, Arrivage, Promo… Invente-les quand tu veux.',
    table: 'etiquettes',
    ordre: [['ordre', true], ['nom', true]],
    libelleAjout: 'Ajouter une étiquette',
    titreLigne: (l) => l.nom,
    pastille: (l) => l.couleur,
    champs: [
      { cle: 'nom', label: 'Nom', type: 'text', requis: true },
      { cle: 'couleur', label: 'Couleur', type: 'color' },
      ORDRE,
      { cle: 'actif', label: 'Utilisable sur les produits', type: 'checkbox' },
    ],
  },

  collections: {
    titre: 'Collections',
    description: 'Les rayons de l’accueil : « Arrivage du jour », « Promotions de la semaine »…',
    table: 'collections',
    ordre: [['ordre', true], ['nom', true]],
    dossierImages: 'collections',
    libelleAjout: 'Ajouter une collection',
    titreLigne: (l) => l.nom,
    detailLigne: (l) => l.description || '',
    champs: [
      { cle: 'nom', label: 'Nom', type: 'text', requis: true },
      { cle: 'description', label: 'Description (facultatif)', type: 'textarea' },
      { cle: 'image_url', label: 'Image (facultatif)', type: 'image' },
      ORDRE,
      ACTIF,
      { cle: 'debut', label: 'Visible à partir du (facultatif)', type: 'datetime' },
      { cle: 'fin', label: 'Visible jusqu’au (facultatif)', type: 'datetime' },
    ],
  },

  zones: {
    titre: 'Zones de livraison',
    description: 'Les quartiers que tu livres, avec les frais et le délai.',
    table: 'zones_livraison',
    ordre: [['ordre', true], ['nom', true]],
    libelleAjout: 'Ajouter une zone',
    titreLigne: (l) => l.nom,
    detailLigne: (l) => `${formaterPrix(l.frais)}${l.delai_estime ? ` · ${l.delai_estime}` : ''}`,
    champs: [
      { cle: 'nom', label: 'Nom de la zone', type: 'text', requis: true },
      { cle: 'frais', label: 'Frais de livraison (FCFA)', type: 'number', defaut: '0' },
      {
        cle: 'delai_estime',
        label: 'Délai estimé (facultatif)',
        type: 'text',
        aide: 'Par exemple : 30 à 45 min',
      },
      ORDRE,
      { cle: 'actif', label: 'Proposée aux clients', type: 'checkbox' },
    ],
  },

  creneaux: {
    titre: 'Créneaux de livraison',
    description: 'Les plages horaires que le client peut souhaiter.',
    table: 'creneaux_livraison',
    ordre: [['ordre', true], ['heure_debut', true]],
    libelleAjout: 'Ajouter un créneau',
    titreLigne: (l) => l.libelle,
    detailLigne: (l) => `${String(l.heure_debut).slice(0, 5)} – ${String(l.heure_fin).slice(0, 5)}`,
    champs: [
      {
        cle: 'libelle',
        label: 'Nom du créneau',
        type: 'text',
        requis: true,
        aide: 'Par exemple : Matin (8 h - 11 h)',
      },
      { cle: 'heure_debut', label: 'Début', type: 'time', requis: true },
      { cle: 'heure_fin', label: 'Fin', type: 'time', requis: true },
      ORDRE,
      { cle: 'actif', label: 'Proposé aux clients', type: 'checkbox' },
    ],
  },

  bannieres: {
    titre: 'Bannières',
    description: 'Les bandeaux et promotions du haut de l’accueil.',
    table: 'bannieres',
    ordre: [['ordre', true], ['titre', true]],
    dossierImages: 'bannieres',
    libelleAjout: 'Ajouter une bannière',
    titreLigne: (l) => l.titre,
    detailLigne: (l) => l.sous_titre || '',
    champs: [
      { cle: 'titre', label: 'Titre', type: 'text', requis: true },
      { cle: 'sous_titre', label: 'Sous-titre (facultatif)', type: 'text' },
      { cle: 'image_url', label: 'Image de fond (facultatif)', type: 'image' },
      {
        cle: 'lien',
        label: 'Lien (facultatif)',
        type: 'text',
        aide: 'Par exemple /catalogue?etiquette=promotion ou https://…',
        valider: verifierLien,
      },
      { cle: 'debut', label: 'Affichée à partir du (facultatif)', type: 'datetime' },
      { cle: 'fin', label: 'Affichée jusqu’au (facultatif)', type: 'datetime' },
      ORDRE,
      { cle: 'actif', label: 'Affichée', type: 'checkbox' },
    ],
  },
}