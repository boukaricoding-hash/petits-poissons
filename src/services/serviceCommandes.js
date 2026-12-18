import { clientSupabase } from './clientSupabase'

const MESSAGE_GENERAL =
  "La commande n'a pas pu être enregistrée. Vérifiez votre connexion et réessayez."

// Les variantes du panier avec les prix ACTUELS de la base
export async function chargerVariantesPanier(ids) {
  if (ids.length === 0) return []
  const { data, error } = await clientSupabase
    .from('variantes')
    .select(`
      id, nom, prix_vente, ancien_prix, stock, quantite_minimale, quantite_maximale, actif,
      paliers_prix ( id, quantite_a_partir_de, prix_unitaire ),
      produits (
        id, nom, statut, disponible_a_partir_de, disponible_jusqua,
        medias_produit ( url, type, principale, ordre )
      )
    `)
    .in('id', ids)
  if (error) throw new Error('Impossible de charger votre panier : ' + error.message)
  return data
}

export async function chargerZones() {
  const { data, error } = await clientSupabase
    .from('zones_livraison')
    .select('id, nom, frais, delai_estime')
    .order('ordre', { ascending: true })
    .order('nom', { ascending: true })
  if (error) throw new Error('Impossible de charger les zones de livraison.')
  return data
}

export async function chargerCreneaux() {
  const { data, error } = await clientSupabase
    .from('creneaux_livraison')
    .select('id, libelle')
    .order('ordre', { ascending: true })
  if (error) throw new Error('Impossible de charger les créneaux de livraison.')
  return data
}

export async function chargerAdresses(idUtilisateur) {
  const { data, error } = await clientSupabase
    .from('adresses')
    .select('id, libelle, quartier, repere, details, par_defaut')
    .eq('utilisateur_id', idUtilisateur)
    .order('par_defaut', { ascending: false })
    .order('cree_le', { ascending: true })
  if (error) throw new Error('Impossible de charger vos adresses.')
  return data
}

export async function enregistrerAdresse(idUtilisateur, adresse, parDefaut) {
  const { error } = await clientSupabase.from('adresses').insert({
    utilisateur_id: idUtilisateur,
    quartier: adresse.quartier,
    repere: adresse.repere || null,
    details: adresse.details || null,
    par_defaut: parDefaut,
  })
  if (error) throw new Error(error.message)
}

export async function verifierCoupon(code, sousTotal) {
  const { data, error } = await clientSupabase.rpc('verifier_coupon', {
    p_code: code,
    p_sous_total: sousTotal,
  })
  if (error) throw new Error(error.message)
  return data
}

// Toute la commande est creee en une seule operation, cote base de donnees
export async function creerCommande({
  lignes,
  zoneId,
  creneauId,
  modePaiement,
  quartier,
  repere,
  details,
  note,
  codeCoupon,
}) {
  const { data, error } = await clientSupabase.rpc('creer_commande', {
    p_lignes: lignes,
    p_zone_id: zoneId,
    p_creneau_id: creneauId,
    p_mode_paiement: modePaiement,
    p_quartier: quartier,
    p_repere: repere || null,
    p_details: details || null,
    p_note: note || null,
    p_code_coupon: codeCoupon,
  })
  if (error) {
    // P0001 = message ecrit par nous dans la fonction (stock, coupon...) : deja en francais
    if (error.code === 'P0001') throw new Error(error.message)
    console.error('Commande impossible :', error.message)
    throw new Error(MESSAGE_GENERAL)
  }
  return data
}

export async function chargerCommande(id) {
  const { data, error } = await clientSupabase
    .from('commandes')
    .select(`
      id, numero, statut, mode_paiement, total_produits, frais_livraison, remise, total_final,
      creneau_souhaite, adresse_quartier,
      lignes_commande ( id, nom_produit, nom_variante, quantite, total_ligne )
    `)
    .eq('id', id)
    .maybeSingle()
  if (error) {
    if (error.code === '22P02') return null
    throw new Error('Impossible de charger la commande.')
  }
  return data
}

// Temps reel : prevenir le client quand SA commande change (statut, paiement...)
// Renvoie une fonction pour arreter l'ecoute.
export function suivreCommande(id, surChangement) {
  const canal = clientSupabase
    .channel('commande-' + id + '-' + Math.random().toString(36).slice(2))
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'commandes', filter: `id=eq.${id}` },
      () => surChangement()
    )
    .subscribe()

  return () => {
    clientSupabase.removeChannel(canal)
  }
}
// Liste des commandes du client connecte, les plus recentes d'abord
export async function chargerMesCommandes(idUtilisateur) {
  const { data, error } = await clientSupabase
    .from('commandes')
    .select(`
      id, numero, statut, etat_paiement, mode_paiement, total_final, cree_le,
      lignes_commande ( id, nom_produit, quantite )
    `)
    .eq('client_id', idUtilisateur)
    .order('cree_le', { ascending: false })
    .limit(100)
  if (error) {
    console.error('Liste des commandes impossible :', error.message)
    throw new Error('Impossible de charger vos commandes.')
  }
  return data
}

// Detail d'une commande avec ses etapes (historique) et le motif d'annulation
export async function chargerSuiviCommande(id) {
  const { data, error } = await clientSupabase
    .from('commandes')
    .select(`
      id, numero, statut, etat_paiement, mode_paiement,
      total_produits, frais_livraison, remise, total_final,
      creneau_souhaite, adresse_quartier, adresse_repere, cree_le,
      lignes_commande ( id, nom_produit, nom_variante, quantite, total_ligne ),
      historique_statuts ( id, nouveau_statut, cree_le ),
      annulations ( id, motif, cree_le )
    `)
    .eq('id', id)
    .maybeSingle()
  if (error) {
    if (error.code === '22P02') return null
    console.error('Suivi de la commande impossible :', error.message)
    throw new Error('Impossible de charger la commande.')
  }
  if (!data) return null
  const historique = [...(data.historique_statuts || [])].sort(
    (a, b) => new Date(a.cree_le) - new Date(b.cree_le)
  )
  return { ...data, historique_statuts: historique }
}

// Temps reel : prevenir le client quand l'une de SES commandes change
// Renvoie une fonction pour arreter l'ecoute.
export function suivreMesCommandes(idUtilisateur, surChangement) {
  const canal = clientSupabase
    .channel('mes-commandes-' + Math.random().toString(36).slice(2))
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'commandes', filter: `client_id=eq.${idUtilisateur}` },
      () => surChangement()
    )
    .subscribe()

  return () => {
    clientSupabase.removeChannel(canal)
  }
}