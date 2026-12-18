// Traduit les erreurs de Supabase en messages clairs pour le client.
export function traduireErreurAuthentification(erreur) {
  const code = erreur?.code
  const message = String(erreur?.message ?? '').toLowerCase()

  if (code === 'user_already_exists' || message.includes('already registered')) {
    return 'Ce numéro est déjà utilisé. Connectez-vous, ou contactez le vendeur si vous avez oublié votre mot de passe.'
  }
  if (code === 'invalid_credentials' || message.includes('invalid login')) {
    return 'Numéro ou mot de passe incorrect.'
  }
  if (code === 'weak_password') {
    return 'Mot de passe trop faible. Utilisez au moins 6 caractères.'
  }
  if (erreur?.status === 429 || String(code ?? '').startsWith('over_')) {
    return 'Trop de tentatives. Attendez quelques minutes puis réessayez.'
  }
  if (code === 'email_not_confirmed') {
    return "Votre compte n'est pas encore activé. Contactez le vendeur."
  }
  if (erreur?.name === 'AuthRetryableFetchError' || message.includes('fetch')) {
    return 'Connexion impossible. Vérifiez votre connexion internet.'
  }
  return 'Une erreur est survenue. Réessayez dans un instant.'
}