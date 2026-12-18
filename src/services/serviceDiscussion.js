import { clientSupabase } from './clientSupabase'
import { compresserImage } from '../utilitaires/compresserImage'
import { identifiantUnique } from '../utilitaires/identifiants'

const BUCKET_CHAT = 'pieces-jointes-chat'
const LIMITE_MESSAGES = 100
const DUREE_LIEN_SECONDES = 3600
const MARGE_LIEN_MS = 5 * 60 * 1000
const MESSAGE_GENERAL = 'Action impossible pour le moment. Vérifiez votre connexion et réessayez.'
const COLONNES_MESSAGE = 'id, auteur_id, texte, type, fichier_url, lu, cree_le'

export const LONGUEUR_MAXIMALE_MESSAGE = 2000

const MOTIF_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function estUuid(valeur) {
  return MOTIF_UUID.test(String(valeur ?? ''))
}

// P0001 = message ecrit par nous dans la base (deja en francais)
function erreurAction(error) {
  if (error.code === 'P0001') return new Error(error.message)
  console.error('Discussion impossible :', error.message)
  return new Error(MESSAGE_GENERAL)
}

// Une relation plusieurs-pour-un peut revenir en objet ou en tableau
function premier(valeur) {
  if (Array.isArray(valeur)) return valeur[0] ?? null
  return valeur ?? null
}

// ---------------------------------------------------------------------
// Ouvrir une conversation
// ---------------------------------------------------------------------

// Client : sa conversation (creee au besoin), liee a une commande si elle est a lui
export async function ouvrirMaConversation(commandeId = null) {
  const { data, error } = await clientSupabase.rpc('ouvrir_conversation', {
    p_commande_id: commandeId,
  })
  if (error) throw erreurAction(error)
  return data
}

// Vendeur : la conversation du client d'une commande
export async function ouvrirConversationPourCommande(commandeId) {
  const { data, error } = await clientSupabase.rpc('ouvrir_conversation_commande', {
    p_commande_id: commandeId,
  })
  if (error) throw erreurAction(error)
  return data
}

// Vendeur : changer (ou retirer avec null) la commande liee
export async function lierCommande(conversationId, commandeId) {
  const { error } = await clientSupabase.rpc('lier_conversation_commande', {
    p_conversation_id: conversationId,
    p_commande_id: commandeId,
  })
  if (error) throw erreurAction(error)
}

// ---------------------------------------------------------------------
// Lecture
// ---------------------------------------------------------------------

export async function chargerConversation(id) {
  const { data, error } = await clientSupabase
    .from('conversations')
    .select('id, client_id, commande_id, utilisateurs ( nom, telephone ), commandes ( id, numero, statut )')
    .eq('id', id)
    .maybeSingle()
  if (error) {
    if (error.code === '22P02') return null
    console.error('Conversation impossible a charger :', error.message)
    throw new Error('Impossible de charger la discussion.')
  }
  if (!data) return null
  return {
    id: data.id,
    client_id: data.client_id,
    commande_id: data.commande_id,
    client: premier(data.utilisateurs),
    commande: premier(data.commandes),
  }
}

// Liste du vendeur : les conversations qui ont au moins un message, les plus recentes d'abord
export async function chargerConversationsVendeur() {
  const { data, error } = await clientSupabase
    .from('conversations')
    .select(
      'id, client_id, commande_id, dernier_message, dernier_message_le, nombre_messages, non_lus_vendeur, utilisateurs ( nom, telephone ), commandes ( numero )'
    )
    .gt('nombre_messages', 0)
    .order('dernier_message_le', { ascending: false, nullsFirst: false })
    .limit(200)
  if (error) {
    console.error('Liste des conversations impossible :', error.message)
    throw new Error('Impossible de charger les discussions.')
  }
  return data.map((c) => ({
    ...c,
    client: premier(c.utilisateurs),
    commande: premier(c.commandes),
  }))
}

// Les 100 derniers messages, du plus ancien au plus recent
export async function chargerMessages(conversationId) {
  const { data, error } = await clientSupabase
    .from('messages')
    .select(COLONNES_MESSAGE)
    .eq('conversation_id', conversationId)
    .order('cree_le', { ascending: false })
    .limit(LIMITE_MESSAGES)
  if (error) {
    console.error('Messages impossibles a charger :', error.message)
    throw new Error('Impossible de charger les messages.')
  }
  return [...data].reverse()
}

export async function chargerCommandesDuClient(clientId) {
  const { data, error } = await clientSupabase
    .from('commandes')
    .select('id, numero, statut')
    .eq('client_id', clientId)
    .order('cree_le', { ascending: false })
    .limit(30)
  if (error) {
    console.error('Commandes du client impossibles a charger :', error.message)
    throw new Error('Impossible de charger les commandes du client.')
  }
  return data
}

// Total de messages non lus : pour un client (clientId) ou pour le vendeur (null)
export async function compterMessagesNonLus({ clientId = null } = {}) {
  let requete = clientSupabase.from('conversations').select('non_lus_client, non_lus_vendeur').limit(1000)
  if (clientId) requete = requete.eq('client_id', clientId)
  const { data, error } = await requete
  if (error) throw new Error(error.message)
  return data.reduce((total, c) => total + (clientId ? c.non_lus_client : c.non_lus_vendeur), 0)
}

// ---------------------------------------------------------------------
// Envoi
// ---------------------------------------------------------------------

export async function envoyerTexteMessage({ conversationId, auteurId, texte }) {
  const propre = String(texte ?? '').trim()
  if (!propre) throw new Error('Écrivez un message avant d’envoyer.')
  if (propre.length > LONGUEUR_MAXIMALE_MESSAGE) {
    throw new Error(`Message trop long (maximum ${LONGUEUR_MAXIMALE_MESSAGE} caractères).`)
  }
  const { data, error } = await clientSupabase
    .from('messages')
    .insert({ conversation_id: conversationId, auteur_id: auteurId, texte: propre, type: 'texte' })
    .select(COLONNES_MESSAGE)
    .single()
  if (error) {
    console.error('Envoi du message impossible :', error.message)
    throw new Error('Le message n’a pas pu être envoyé. Vérifiez votre connexion et réessayez.')
  }
  return data
}

// Photo reduite sur le telephone, rangee dans le dossier du client (nom = son identifiant)
// Renvoie le chemin dans le bucket prive.
export async function televerserPieceJointe(dossierClient, fichier, { capture = false } = {}) {
  let reduit
  try {
    reduit = await compresserImage(fichier, {
      dimensionMax: capture ? 1600 : 1200,
      tailleMaxMo: capture ? 0.4 : 0.25,
    })
  } catch (e) {
    console.error('Compression impossible :', e.message)
    throw new Error('Cette photo ne peut pas être lue. Essayez une autre photo (JPEG ou PNG).', {
      cause: e,
    })
  }

  const chemin = `${dossierClient}/${identifiantUnique()}.jpg`
  const { error } = await clientSupabase.storage.from(BUCKET_CHAT).upload(chemin, reduit, {
    contentType: reduit.type || 'image/jpeg',
    cacheControl: '3600',
    upsert: false,
  })
  if (error) {
    console.error('Envoi de la photo impossible :', error.message)
    throw new Error('L’envoi de la photo a échoué. Vérifiez votre connexion et réessayez.')
  }
  return chemin
}

// type : 'image' ou 'capture_paiement'
export async function envoyerFichierMessage({ conversationId, auteurId, chemin, type, texte = null }) {
  const { data, error } = await clientSupabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      auteur_id: auteurId,
      texte,
      type,
      fichier_url: chemin,
    })
    .select(COLONNES_MESSAGE)
    .single()
  if (error) {
    console.error('Envoi du message impossible :', error.message)
    throw new Error('Le message n’a pas pu être envoyé. Vérifiez votre connexion et réessayez.')
  }
  return data
}

// ---------------------------------------------------------------------
// Pieces jointes : le bucket est prive, on demande un lien temporaire (1 h)
// ---------------------------------------------------------------------
const liensEnCache = new Map()

export async function lienPieceJointe(chemin) {
  const connu = liensEnCache.get(chemin)
  if (connu && connu.expire > Date.now()) return connu.url

  const { data, error } = await clientSupabase.storage
    .from(BUCKET_CHAT)
    .createSignedUrl(chemin, DUREE_LIEN_SECONDES)
  if (error || !data?.signedUrl) {
    console.error('Lien de la piece jointe impossible :', error?.message)
    return null
  }
  liensEnCache.set(chemin, {
    url: data.signedUrl,
    expire: Date.now() + DUREE_LIEN_SECONDES * 1000 - MARGE_LIEN_MS,
  })
  return data.signedUrl
}

// ---------------------------------------------------------------------
// Lecture : remet les compteurs a zero et marque les messages comme lus
// ---------------------------------------------------------------------
export async function marquerLue(conversationId) {
  const { error } = await clientSupabase.rpc('marquer_conversation_lue', {
    p_conversation_id: conversationId,
  })
  if (error) console.error('Marquage comme lu impossible :', error.message)
}

// ---------------------------------------------------------------------
// Temps reel (chaque fonction renvoie de quoi arreter l'ecoute)
// ---------------------------------------------------------------------

// surChangement recoit { type: 'INSERT' | 'UPDATE', message }
// surStatut recoit 'SUBSCRIBED' a chaque (re)connexion
export function suivreMessages(conversationId, surChangement, surStatut) {
  const canal = clientSupabase
    .channel('messages-' + conversationId + '-' + Math.random().toString(36).slice(2))
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      (charge) => surChangement({ type: charge.eventType, message: charge.new })
    )
    .subscribe((statut) => {
      if (surStatut) surStatut(statut)
    })

  return () => {
    clientSupabase.removeChannel(canal)
  }
}

// clientId : seulement les conversations de ce client ; sinon toutes (vendeur)
export function suivreConversations({ clientId = null } = {}, surChangement) {
  const options = { event: '*', schema: 'public', table: 'conversations' }
  if (clientId) options.filter = `client_id=eq.${clientId}`

  const canal = clientSupabase
    .channel('conversations-' + Math.random().toString(36).slice(2))
    .on('postgres_changes', options, () => surChangement())
    .subscribe()

  return () => {
    clientSupabase.removeChannel(canal)
  }
}