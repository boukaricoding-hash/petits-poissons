import { clientSupabase } from './clientSupabase'

const LIMITE = 50

// Attention : le vendeur a acces a TOUTES les notifications (regle d'acces),
// donc on filtre toujours sur l'identifiant de la personne connectee.
export async function chargerNotifications(idUtilisateur) {
  const { data, error } = await clientSupabase
    .from('notifications')
    .select('id, type, titre, texte, lien, lue, cree_le')
    .eq('utilisateur_id', idUtilisateur)
    .order('cree_le', { ascending: false })
    .limit(LIMITE)
  if (error) {
    console.error('Notifications impossibles a charger :', error.message)
    throw new Error('Impossible de charger les notifications.')
  }
  return data
}

export async function marquerNotificationLue(id) {
  const { error } = await clientSupabase.from('notifications').update({ lue: true }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function marquerToutesLues(idUtilisateur) {
  const { error } = await clientSupabase
    .from('notifications')
    .update({ lue: true })
    .eq('utilisateur_id', idUtilisateur)
    .eq('lue', false)
  if (error) throw new Error(error.message)
}

// Temps reel : une nouvelle notification (ou un changement) pour cette personne
export function suivreNotifications(idUtilisateur, surChangement) {
  const canal = clientSupabase
    .channel('notifications-' + Math.random().toString(36).slice(2))
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'notifications',
        filter: `utilisateur_id=eq.${idUtilisateur}`,
      },
      () => surChangement()
    )
    .subscribe()

  return () => {
    clientSupabase.removeChannel(canal)
  }
}