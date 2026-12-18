import { clientSupabase } from './clientSupabase'

const LIMITE_LISTE = 200
const MESSAGE_GENERAL = 'Action impossible pour le moment. Vérifiez votre connexion et réessayez.'

// Erreur d'une fonction SQL : P0001 = message ecrit par nous dans la base (deja en francais)
function erreurAction(error) {
  if (error.code === 'P0001') return new Error(error.message)
  console.error('Action vendeur impossible :', error.message)
  return new Error(MESSAGE_GENERAL)
}

// Garde lettres, chiffres, espaces et tirets : evite de casser le filtre de recherche
function nettoyerRecherche(texte) {
  return String(texte || '')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// Une relation un-pour-un peut revenir en objet ou en tableau selon la base
function premier(valeur) {
  if (Array.isArray(valeur)) return valeur[0] ?? null
  return valeur ?? null
}

// ---------------------------------------------------------------------
// Lecture
// ---------------------------------------------------------------------

// Chiffres du tableau de bord (calcules par la base)
export async function chargerStatistiques() {
  const { data, error } = await clientSupabase.rpc('statistiques_tableau_de_bord')
  if (error) {
    console.error('Statistiques impossibles :', error.message)
    throw new Error('Impossible de charger les statistiques.')
  }
  return {
    commandesDuJour: Number(data.commandes_du_jour) || 0,
    enAttente: Number(data.en_attente) || 0,
    paiementConfirme: Number(data.paiement_confirme) || 0,
    enPreparation: Number(data.en_preparation) || 0,
    enLivraison: Number(data.en_livraison) || 0,
    chiffreAffairesJour: Number(data.chiffre_affaires_jour) || 0,
    beneficeJour: Number(data.benefice_jour) || 0,
  }
}

// Liste des commandes, les plus recentes d'abord (statut et recherche facultatifs)
export async function chargerCommandesVendeur({ statut = '', recherche = '' } = {}) {
  let requete = clientSupabase
    .from('commandes')
    .select(
      'id, numero, statut, etat_paiement, mode_paiement, total_final, nom_client, telephone_client, adresse_quartier, cree_le'
    )
    .order('cree_le', { ascending: false })
    .limit(LIMITE_LISTE)

  if (statut) requete = requete.eq('statut', statut)

  const terme = nettoyerRecherche(recherche)
  if (terme) {
    requete = requete.or(
      `numero.ilike.%${terme}%,nom_client.ilike.%${terme}%,telephone_client.ilike.%${terme}%`
    )
  }

  const { data, error } = await requete
  if (error) {
    console.error('Liste des commandes impossible :', error.message)
    throw new Error('Impossible de charger les commandes.')
  }
  return data
}

// Detail complet d'une commande, avec le benefice calcule
export async function chargerDetailCommandeVendeur(id) {
  const { data, error } = await clientSupabase
    .from('commandes')
    .select(`
      id, numero, statut, etat_paiement, mode_paiement,
      total_produits, frais_livraison, remise, total_final,
      creneau_souhaite, nom_client, telephone_client,
      adresse_quartier, adresse_repere, adresse_details,
      note_client, note_interne, cree_le,
      paiement_confirme_le, preparation_le, livraison_le, livree_le, annulee_le,
      lignes_commande (
        id, nom_produit, nom_variante, quantite, prix_unitaire, total_ligne,
        couts_lignes_commande ( prix_achat )
      ),
      historique_statuts ( id, ancien_statut, nouveau_statut, raison, cree_le ),
      paiements ( id, montant, moyen, reference, confirme_le ),
      annulations ( id, motif, cree_le )
    `)
    .eq('id', id)
    .maybeSingle()

  if (error) {
    if (error.code === '22P02') return null
    console.error('Detail de la commande impossible :', error.message)
    throw new Error('Impossible de charger la commande.')
  }
  if (!data) return null

  const lignes = (data.lignes_commande || []).map((ligne) => {
    const cout = premier(ligne.couts_lignes_commande)
    const prixAchat = cout ? Number(cout.prix_achat) : 0
    return {
      ...ligne,
      prixAchat,
      beneficeLigne: Number(ligne.total_ligne) - ligne.quantite * prixAchat,
    }
  })

  // Meme regle que le tableau de bord : produits - cout d'achat - remise (sans la livraison)
  const benefice = lignes.reduce((total, l) => total + l.beneficeLigne, 0) - Number(data.remise)

  const historique = [...(data.historique_statuts || [])].sort(
    (a, b) => new Date(a.cree_le) - new Date(b.cree_le)
  )

  return { ...data, lignes_commande: lignes, historique_statuts: historique, benefice }
}

// ---------------------------------------------------------------------
// Actions (fonctions SQL de la migration 008)
// ---------------------------------------------------------------------

export async function confirmerPaiement(id, reference = '') {
  const { data, error } = await clientSupabase.rpc('confirmer_paiement', {
    p_commande_id: id,
    p_reference: reference.trim() || null,
  })
  if (error) throw erreurAction(error)
  return data
}

// Etape suivante : en_preparation, puis en_livraison, puis livree
export async function changerStatut(id, nouveauStatut, raison = '') {
  const { data, error } = await clientSupabase.rpc('changer_statut_commande', {
    p_commande_id: id,
    p_nouveau_statut: nouveauStatut,
    p_raison: raison.trim() || null,
  })
  if (error) throw erreurAction(error)
  return data
}

export async function annulerCommande(id, motif, remettreEnStock = true) {
  const { data, error } = await clientSupabase.rpc('annuler_commande', {
    p_commande_id: id,
    p_motif: motif.trim(),
    p_remettre_en_stock: remettreEnStock,
  })
  if (error) throw erreurAction(error)
  return data
}

// ---------------------------------------------------------------------
// Temps reel : prevenir le vendeur d'une nouvelle commande ou d'un changement
// Renvoie une fonction pour arreter l'ecoute.
// surChangement recoit { type: 'INSERT' ou 'UPDATE', commande }
// ---------------------------------------------------------------------
export function suivreCommandes(surChangement) {
  const canal = clientSupabase
    .channel('commandes-vendeur-' + Math.random().toString(36).slice(2))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'commandes' }, (charge) => {
      surChangement({ type: charge.eventType, commande: charge.new })
    })
    .subscribe()

  return () => {
    clientSupabase.removeChannel(canal)
  }
}