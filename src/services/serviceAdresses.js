import { clientSupabase } from './clientSupabase'

export async function listerAdresses(utilisateurId) {
  if (!utilisateurId) return []
  const { data, error } = await clientSupabase
    .from('adresses')
    .select('*')
    .eq('utilisateur_id', utilisateurId)
    .order('par_defaut', { ascending: false })
    .order('cree_le', { ascending: true })
  if (error) {
    console.error('Adresses impossibles a charger :', error.message)
    throw new Error('Impossible de charger vos adresses.')
  }
  return data
}

// donnees : libelle, quartier, repere, details, par_defaut
export async function enregistrerAdresse(utilisateurId, id, donnees) {
  const requete = id
    ? clientSupabase.from('adresses').update(donnees).eq('id', id)
    : clientSupabase.from('adresses').insert({ ...donnees, utilisateur_id: utilisateurId })
  const { data, error } = await requete.select('id').single()
  if (error) {
    console.error('Adresse impossible a enregistrer :', error.message)
    throw new Error('Enregistrement impossible. Vérifiez votre connexion et réessayez.')
  }
  // Une seule adresse par defaut
  if (donnees.par_defaut) {
    const { error: erreurDefaut } = await clientSupabase
      .from('adresses')
      .update({ par_defaut: false })
      .eq('utilisateur_id', utilisateurId)
      .neq('id', data.id)
    if (erreurDefaut) console.error('Adresse par defaut non mise a jour :', erreurDefaut.message)
  }
}

export async function supprimerAdresse(id) {
  const { error } = await clientSupabase.from('adresses').delete().eq('id', id)
  if (error) {
    console.error('Suppression impossible :', error.message)
    throw new Error('Suppression impossible. Vérifiez votre connexion et réessayez.')
  }
}