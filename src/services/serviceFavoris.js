import { clientSupabase } from './clientSupabase'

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

export async function ajouterFavori(idUtilisateur, idProduit) {
  const { error } = await clientSupabase
    .from('favoris')
    .insert({ utilisateur_id: idUtilisateur, produit_id: idProduit })
  // 23505 = deja en favori : ce n'est pas une erreur
  if (error && error.code !== '23505') throw new Error(error.message)
}

export async function retirerFavori(idUtilisateur, idProduit) {
  const { error } = await clientSupabase
    .from('favoris')
    .delete()
    .eq('utilisateur_id', idUtilisateur)
    .eq('produit_id', idProduit)
  if (error) throw new Error(error.message)
}
