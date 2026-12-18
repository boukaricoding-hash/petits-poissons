import { clientSupabase } from './clientSupabase'
import { supprimerFichiers, televerserImage } from './serviceStockage'

const BUCKET = 'medias-boutique'

export const SECTIONS_BOUTIQUE = [
  { valeur: 'vendeur', libelle: 'Moi (visage, présentation)' },
  { valeur: 'etal', libelle: 'Mon étal' },
  { valeur: 'marche', libelle: 'Le marché' },
  { valeur: 'autre', libelle: 'Autre' },
]

export async function listerToutesMediasBoutique() {
  const { data, error } = await clientSupabase
    .from('medias_boutique')
    .select('*')
    .order('section', { ascending: true })
    .order('ordre', { ascending: true })
  if (error) {
    console.error('Photos de la boutique impossibles a charger :', error.message)
    throw new Error('Impossible de charger les photos de la boutique.')
  }
  return data
}

export async function ajouterPhotoBoutique(fichier, section, legende) {
  const { url, miniatureUrl } = await televerserImage(BUCKET, 'photos', fichier, {
    miniature: true,
    dimensionMax: 1200,
    tailleMaxMo: 0.2,
  })
  const { error } = await clientSupabase.from('medias_boutique').insert({
    type: 'image',
    url,
    miniature_url: miniatureUrl,
    legende: legende || null,
    section,
  })
  if (error) {
    console.error('Photo non enregistree :', error.message)
    await supprimerFichiers(BUCKET, [url, miniatureUrl].filter(Boolean))
    throw new Error('Enregistrement de la photo impossible. Réessayez.')
  }
}

export async function supprimerPhotoBoutique(media) {
  const { error } = await clientSupabase.from('medias_boutique').delete().eq('id', media.id)
  if (error) {
    console.error('Suppression impossible :', error.message)
    throw new Error('Suppression impossible. Vérifiez votre connexion et réessayez.')
  }
  await supprimerFichiers(BUCKET, [media.url, media.miniature_url].filter(Boolean))
}