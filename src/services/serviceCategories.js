import { clientSupabase } from './clientSupabase'

export async function chargerCategories() {
  const { data, error } = await clientSupabase
    .from('categories')
    .select('id, nom, categorie_parente_id, image_url, ordre')
    .eq('actif', true)
    .order('ordre', { ascending: true })
    .order('nom', { ascending: true })

  if (error) {
    throw new Error('Impossible de charger les catégories : ' + error.message)
  }
  return data
}