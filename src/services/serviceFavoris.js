import { clientSupabase } from './clientSupabase'

// Message envoye a toute l'application quand la liste des favoris change
// (permet au compteur de la barre du bas de se mettre a jour tout de suite)
export const EVENEMENT_FAVORIS = 'favoris:change'

function annoncerChangement() {
  window.dispatchEvent(new Event(EVENEMENT_FAVORIS))
}

export async function lireFavori(idUtilisateur, idProduit) {
  const { data, error } = await clientSupabase
    .from('favoris')
    .select('produit_id')
    .eq('utilisateur_id', idUtilisateur)
    .eq('produit_id', idProduit)
    .maybeSingle()
  if (error) {
    console.error('Lecture du favori impossible :', error.message)
    return false
  }
  return Boolean(data)
}

// Nombre de favoris du client
export async function compterFavoris(idUtilisateur) {
  const { count, error } = await clientSupabase
    .from('favoris')
    .select('produit_id', { count: 'exact', head: true })
    .eq('utilisateur_id', idUtilisateur)
  if (error) {
    console.error('Comptage des favoris impossible :', error.message)
    return 0
  }
  return count ?? 0
}

export async function ajouterFavori(idUtilisateur, idProduit) {
  const { error } = await clientSupabase
    .from('favoris')
    .insert({ utilisateur_id: idUtilisateur, produit_id: idProduit })
  // 23505 = deja en favori : ce n'est pas une erreur
  if (error && error.code !== '23505') throw new Error(error.message)
  annoncerChangement()
}

export async function retirerFavori(idUtilisateur, idProduit) {
  const { error } = await clientSupabase
    .from('favoris')
    .delete()
    .eq('utilisateur_id', idUtilisateur)
    .eq('produit_id', idProduit)
  if (error) throw new Error(error.message)
  annoncerChangement()
}