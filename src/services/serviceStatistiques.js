import { clientSupabase } from './clientSupabase'

// Ventes, benefice reel par jour, produits les plus vendus, clients fideles
export async function chargerStatistiquesVendeur(jours) {
  const { data, error } = await clientSupabase.rpc('statistiques_vendeur', { p_jours: jours })
  if (error) {
    console.error('Statistiques impossibles a charger :', error.message)
    throw new Error('Impossible de charger les statistiques. Vérifiez votre connexion et réessayez.')
  }
  return data
}