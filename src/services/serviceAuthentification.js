import { clientSupabase } from './clientSupabase.js'
import { telephoneVersEmail } from '../utilitaires/validations.js'
import { traduireErreurAuthentification } from '../utilitaires/messagesErreur.js'

// `telephone` doit deja etre normalise (+228XXXXXXXX)
export async function inscrireClient({ nom, telephone, motDePasse }) {
  const { data, error } = await clientSupabase.auth.signUp({
    email: telephoneVersEmail(telephone),
    password: motDePasse,
    // Le declencheur SQL lit nom et telephone ici ; le role reste toujours "client"
    options: { data: { nom: nom.trim(), telephone } },
  })
  if (error) throw new Error(traduireErreurAuthentification(error))
  if (!data.session) {
    console.error("Inscription sans session : 'Confirm email' est probablement encore active dans Supabase.")
    throw new Error('Votre compte est créé, mais la connexion automatique a échoué. Essayez de vous connecter.')
  }
}

export async function connecterClient({ telephone, motDePasse }) {
  const { error } = await clientSupabase.auth.signInWithPassword({
    email: telephoneVersEmail(telephone),
    password: motDePasse,
  })
  if (error) throw new Error(traduireErreurAuthentification(error))
}

export async function deconnecterUtilisateur() {
  await clientSupabase.auth.signOut()
}

export async function chargerProfil(idUtilisateur) {
  const { data, error } = await clientSupabase
    .from('utilisateurs')
    .select('id, nom, telephone, role, photo_url, actif')
    .eq('id', idUtilisateur)
    .maybeSingle()
  if (error) {
    console.error('Lecture du profil impossible :', error.message)
    return null
  }
  return data
}