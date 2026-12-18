import { clientSupabase } from './clientSupabase'

// Les avis valides par le vendeur, plus le tien s'il est en attente (regle d'acces)
export async function chargerAvis(idProduit) {
  const { data, error } = await clientSupabase
    .from('avis')
    .select('id, note, commentaire, valide, cree_le')
    .eq('produit_id', idProduit)
    .order('cree_le', { ascending: false })
  if (error) throw new Error('Impossible de charger les avis : ' + error.message)
  return data
}

// Un avis est toujours cree "non valide" : seul le vendeur peut le valider
export async function ajouterAvis({ idUtilisateur, idProduit, note, commentaire }) {
  const { error } = await clientSupabase
    .from('avis')
    .insert({ utilisateur_id: idUtilisateur, produit_id: idProduit, note, commentaire })
  if (error) {
    if (error.code === '23505') {
      throw new Error('Vous avez déjà donné votre avis sur ce produit.')
    }
    throw new Error("Votre avis n'a pas pu être envoyé. Réessayez dans un instant.")
  }
}
