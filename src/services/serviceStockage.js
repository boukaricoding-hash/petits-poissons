import { clientSupabase } from './clientSupabase'
import { compresserImage } from '../utilitaires/compresserImage'
import { identifiantUnique } from '../utilitaires/identifiants'

const MESSAGE_ENVOI = "L'envoi du fichier a échoué. Vérifiez votre connexion et réessayez."

// https://.../object/public/images-produits/abc/photo.jpg -> abc/photo.jpg
export function cheminDepuisUrl(url, bucket) {
  if (!url) return null
  const marque = `/${bucket}/`
  const position = url.indexOf(marque)
  if (position === -1) return null
  return decodeURIComponent(url.slice(position + marque.length).split('?')[0])
}

// Envoie un fichier et renvoie son adresse publique
export async function televerserFichier(bucket, chemin, fichier) {
  const { error } = await clientSupabase.storage.from(bucket).upload(chemin, fichier, {
    contentType: fichier.type || undefined,
    cacheControl: '31536000',
    upsert: false,
  })
  if (error) {
    console.error('Envoi impossible :', error.message)
    throw new Error(MESSAGE_ENVOI)
  }
  return clientSupabase.storage.from(bucket).getPublicUrl(chemin).data.publicUrl
}

export async function supprimerFichiers(bucket, urls) {
  const chemins = urls.map((u) => cheminDepuisUrl(u, bucket)).filter(Boolean)
  if (chemins.length === 0) return
  const { error } = await clientSupabase.storage.from(bucket).remove(chemins)
  if (error) console.error('Suppression de fichier impossible :', error.message)
}

// Compresse une photo, l'envoie (avec une petite miniature si demande)
// et renvoie { url, miniatureUrl }
export async function televerserImage(
  bucket,
  dossier,
  fichier,
  { miniature = false, dimensionMax = 1200, tailleMaxMo = 0.2 } = {}
) {
  let principale
  try {
    principale = await compresserImage(fichier, { dimensionMax, tailleMaxMo })
  } catch (e) {
    console.error('Compression impossible :', e.message)
    throw new Error('Cette photo ne peut pas être lue. Essayez une autre photo (JPEG ou PNG).', { cause: e })
  }

  const nom = identifiantUnique()
  const url = await televerserFichier(bucket, `${dossier}/${nom}.jpg`, principale)
  if (!miniature) return { url, miniatureUrl: null }

  try {
    const petite = await compresserImage(fichier, { dimensionMax: 320, tailleMaxMo: 0.03 })
    const miniatureUrl = await televerserFichier(bucket, `${dossier}/miniatures/${nom}.jpg`, petite)
    return { url, miniatureUrl }
  } catch (e) {
    await supprimerFichiers(bucket, [url])
    throw e
  }
}