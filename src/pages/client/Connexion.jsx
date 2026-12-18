import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import Bouton from '../../composants/commun/Bouton.jsx'
import Champ from '../../composants/commun/Champ.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import { useAuthentification } from '../../crochets/useAuthentification.js'
import { normaliserTelephone } from '../../utilitaires/validations.js'

export default function Connexion() {
  const { connecter, chargement, estConnecte, estVendeur } = useAuthentification()
  const emplacement = useLocation()
  const [telephone, setTelephone] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  if (!chargement && estConnecte) {
    return <Navigate to={emplacement.state?.depuis ?? (estVendeur ? '/vendeur' : '/')} replace />
  }

  async function soumettre(evenement) {
    evenement.preventDefault()
    setErreur('')
    const numero = normaliserTelephone(telephone)
    if (!numero) {
      setErreur('Entrez les 8 chiffres de votre numéro, par exemple 90 12 34 56.')
      return
    }
    if (!motDePasse) {
      setErreur('Entrez votre mot de passe.')
      return
    }
    setEnvoi(true)
    try {
      await connecter({ telephone: numero, motDePasse })
    } catch (e) {
      setErreur(e.message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="min-h-dvh bg-[#f6f1e7] px-4 py-8">
      <div className="mx-auto max-w-sm">
        <Link to="/" className="text-sm font-medium text-[#0b4f6c]">
          ← Retour à la boutique
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Connexion</h1>
        <p className="mt-1 text-slate-600">Connectez-vous pour commander et discuter avec le vendeur.</p>

        <form onSubmit={soumettre} className="mt-6 space-y-4" noValidate>
          <Champ
            label="Numéro de téléphone"
            prefixe="+228"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="90 12 34 56"
            value={telephone}
            onChange={(e) => setTelephone(e.target.value)}
          />
          <Champ
            label="Mot de passe"
            type="password"
            autoComplete="current-password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
          />
          <MessageErreur>{erreur}</MessageErreur>
          <Bouton type="submit" enChargement={envoi} className="w-full">
            Se connecter
          </Bouton>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Pas encore de compte ?{' '}
          <Link to="/inscription" state={emplacement.state} className="font-semibold text-[#0b4f6c]">
            Créer un compte
          </Link>
        </p>
        <p className="mt-2 text-center text-xs text-slate-500">
          Mot de passe oublié ? Contactez le vendeur, il le réinitialisera pour vous.
        </p>
      </div>
    </div>
  )
}