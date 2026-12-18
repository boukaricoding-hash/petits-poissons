import { clientSupabase } from './clientSupabase'

// Seules ces tables peuvent etre gerees par ce service
const TABLES_AUTORISEES = ['fournisseurs', 'achats', 'depenses', 'faq', 'pages_legales']

function verifier(table) {
  if (!TABLES_AUTORISEES.includes(table)) throw new Error('Liste non autorisée.')
}

// ordres : [['date_achat', false]]  (true = croissant)
export async function listerTable(table, ordres = []) {
  verifier(table)
  let requete = clientSupabase.from(table).select('*')
  for (const [colonne, croissant] of ordres) {
    requete = requete.order(colonne, { ascending: croissant })
  }
  const { data, error } = await requete
  if (error) {
    console.error('Liste impossible a charger :', error.message)
    throw new Error('Impossible de charger la liste.')
  }
  return data
}

export async function enregistrerLigne(table, id, donnees) {
  verifier(table)
  const requete = id
    ? clientSupabase.from(table).update(donnees).eq('id', id)
    : clientSupabase.from(table).insert(donnees)
  const { error } = await requete
  if (error) {
    if (error.code === '23505') throw new Error('Cette valeur existe déjà. Choisissez-en une autre.')
    if (error.code === '23514') throw new Error('Une des valeurs saisies est incorrecte (vérifiez les nombres).')
    console.error('Enregistrement impossible :', error.message)
    throw new Error('Enregistrement impossible. Vérifiez votre connexion et réessayez.')
  }
}

export async function supprimerLigne(table, id) {
  verifier(table)
  const { error } = await clientSupabase.from(table).delete().eq('id', id)
  if (error) {
    console.error('Suppression impossible :', error.message)
    throw new Error('Suppression impossible. Vérifiez votre connexion et réessayez.')
  }
}