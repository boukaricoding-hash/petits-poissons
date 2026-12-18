import { clientSupabase } from './clientSupabase'
import { supprimerFichiers, televerserFichier, televerserImage } from './serviceStockage'
import { identifiantUnique } from '../utilitaires/identifiants'

export const BUCKET_IMAGES = 'images-produits'
export const BUCKET_VIDEOS = 'videos-produits'
export const FORMATS_VIDEO = ['video/mp4', 'video/webm']
export const TAILLE_VIDEO_ALERTE = 5 * 1024 * 1024
export const TAILLE_VIDEO_MAX = 10 * 1024 * 1024
export const NOMBRE_MAXIMUM_PHOTOS = 10

function echec(message, error) {
  console.error(message, error?.message)
  return new Error(message)
}

export async function chargerMedias(produitId) {
  const { data, error } = await clientSupabase
    .from('medias_produit')
    .select('id, type, url, miniature_url, principale, ordre')
    .eq('produit_id', produitId)
    .order('ordre', { ascending: true })
  if (error) throw echec('Impossible de charger les photos et vidéos.', error)
  return data
}

// Prochain numero d'ordre, et y a-t-il deja une photo principale ?
async function etatActuel(produitId) {
  const { data, error } = await clientSupabase
    .from('medias_produit')
    .select('type, principale, ordre')
    .eq('produit_id', produitId)
  if (error) throw echec('Impossible de vérifier les photos existantes.', error)
  return {
    ordre: data.reduce((max, m) => Math.max(max, m.ordre), 0) + 1,
    aPrincipale: data.some((m) => m.type === 'image' && m.principale),
  }
}

async function enregistrerMedia(ligne) {
  const { error } = await clientSupabase.from('medias_produit').insert(ligne)
  if (error) throw echec('Le fichier est envoyé mais n’a pas pu être enregistré.', error)
}

// Photo : reduite sur le telephone (~200 Ko) + miniature (~25 Ko)
export async function ajouterImage(produitId, fichier) {
  const { ordre, aPrincipale } = await etatActuel(produitId)
  const { url, miniatureUrl } = await televerserImage(BUCKET_IMAGES, produitId, fichier, {
    miniature: true,
  })
  try {
    await enregistrerMedia({
      produit_id: produitId,
      type: 'image',
      url,
      miniature_url: miniatureUrl,
      principale: !aPrincipale,
      ordre,
    })
  } catch (e) {
    await supprimerFichiers(BUCKET_IMAGES, [url, miniatureUrl].filter(Boolean))
    throw e
  }
}

// Video : envoyee telle quelle (les controles de format et de taille sont faits avant)
export async function ajouterVideo(produitId, fichier) {
  const { ordre } = await etatActuel(produitId)
  const extension = fichier.type === 'video/webm' ? 'webm' : 'mp4'
  const url = await televerserFichier(
    BUCKET_VIDEOS,
    `${produitId}/${identifiantUnique()}.${extension}`,
    fichier
  )
  try {
    await enregistrerMedia({
      produit_id: produitId,
      type: 'video',
      url,
      miniature_url: null,
      principale: false,
      ordre,
    })
  } catch (e) {
    await supprimerFichiers(BUCKET_VIDEOS, [url])
    throw e
  }
}

export async function supprimerMedia(produitId, media) {
  const { error } = await clientSupabase.from('medias_produit').delete().eq('id', media.id)
  if (error) throw echec('Suppression impossible.', error)

  await supprimerFichiers(media.type === 'video' ? BUCKET_VIDEOS : BUCKET_IMAGES, [
    media.url,
    media.miniature_url,
  ].filter(Boolean))

  // Si on a supprime la photo principale, la premiere photo restante la remplace
  if (media.type === 'image' && media.principale) {
    const { data } = await clientSupabase
      .from('medias_produit')
      .select('id')
      .eq('produit_id', produitId)
      .eq('type', 'image')
      .order('ordre', { ascending: true })
      .limit(1)
    if (data?.[0]) {
      await clientSupabase.from('medias_produit').update({ principale: true }).eq('id', data[0].id)
    }
  }
}

export async function definirPrincipale(produitId, mediaId) {
  const { error } = await clientSupabase
    .from('medias_produit')
    .update({ principale: true })
    .eq('id', mediaId)
  if (error) throw echec('Impossible de changer la photo principale.', error)
  const { error: erreur2 } = await clientSupabase
    .from('medias_produit')
    .update({ principale: false })
    .eq('produit_id', produitId)
    .neq('id', mediaId)
  if (erreur2) throw echec('Impossible de changer la photo principale.', erreur2)
}

// ids = liste des medias dans le nouvel ordre
export async function reordonnerMedias(ids) {
  const resultats = await Promise.all(
    ids.map((id, index) =>
      clientSupabase.from('medias_produit').update({ ordre: index + 1 }).eq('id', id)
    )
  )
  const erreur = resultats.find((r) => r.error)?.error
  if (erreur) throw echec('Impossible de changer l’ordre.', erreur)
}