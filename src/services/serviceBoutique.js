import { clientSupabase } from './clientSupabase'

// Informations de la boutique (une seule ligne, id = 1)
export async function lireParametresBoutique() {
  const { data, error } = await clientSupabase
    .from('parametres_boutique')
    .select('*')
    .eq('id', 1)
    .maybeSingle()
  if (error) {
    console.error('Boutique impossible a charger :', error.message)
    throw new Error('Impossible de charger les informations de la boutique.')
  }
  return data
}

export async function enregistrerParametresBoutique(donnees) {
  const { data, error } = await clientSupabase
    .from('parametres_boutique')
    .update(donnees)
    .eq('id', 1)
    .select('id')
  if (error) {
    console.error('Enregistrement de la boutique impossible :', error.message)
    throw new Error('Enregistrement impossible. Vérifiez votre connexion et réessayez.')
  }
  if (!data || data.length === 0) {
    throw new Error("Enregistrement refusé : vérifiez que vous êtes connecté en tant que vendeur.")
  }
}

// Photos et videos de la boutique (pour rassurer)
export async function listerMediasBoutique() {
  const { data, error } = await clientSupabase
    .from('medias_boutique')
    .select('*')
    .eq('actif', true)
    .order('ordre', { ascending: true })
  if (error) {
    console.error('Medias de la boutique impossibles a charger :', error.message)
    throw new Error('Impossible de charger les photos de la boutique.')
  }
  return data
}

export async function listerFaq() {
  const { data, error } = await clientSupabase
    .from('faq')
    .select('*')
    .eq('actif', true)
    .order('ordre', { ascending: true })
  if (error) {
    console.error('FAQ impossible a charger :', error.message)
    throw new Error('Impossible de charger les questions fréquentes.')
  }
  return data
}

export async function lirePageLegale(slug) {
  const { data, error } = await clientSupabase
    .from('pages_legales')
    .select('*')
    .eq('slug', slug)
    .eq('actif', true)
    .maybeSingle()
  if (error) {
    console.error('Page impossible a charger :', error.message)
    throw new Error('Impossible de charger cette page.')
  }
  return data
}