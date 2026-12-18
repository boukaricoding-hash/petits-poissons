import { clientSupabase } from './clientSupabase'
import { estEnCours } from '../utilitaires/dates'

export async function chargerBannieres() {
  const { data, error } = await clientSupabase
    .from('bannieres')
    .select('id, titre, sous_titre, image_url, lien, debut, fin, ordre')
    .eq('actif', true)
    .order('ordre', { ascending: true })

  if (error) throw new Error('Impossible de charger les bannières : ' + error.message)
  return data.filter((b) => estEnCours(b.debut, b.fin))
}

export async function chargerCollections() {
  const { data, error } = await clientSupabase
    .from('collections')
    .select('id, nom, description, ordre, debut, fin, collections_produits ( produit_id, ordre )')
    .eq('actif', true)
    .order('ordre', { ascending: true })

  if (error) throw new Error('Impossible de charger les collections : ' + error.message)
  return data.filter((c) => estEnCours(c.debut, c.fin))
}