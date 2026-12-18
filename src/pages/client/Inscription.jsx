import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import Bouton from '../../composants/commun/Bouton.jsx'
import Champ from '../../composants/commun/Champ.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import { useAuthentification } from '../../crochets/useAuthentification.js'
import {
  LONGUEUR_MINIMALE_MOT_DE_PASSE,
  normaliserTelephone,
  validerNom,
} from '../../utilitaires/validations.js'

export default function Inscription() {
  const { inscrire, chargement, estConnecte, estVendeur } = useAuthentification()
  const emplacement = useLocation()
  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [erreurs, setErreurs] = useState({})
  const [erreurGenerale, setErreurGenerale] = useState('')
  const [envoi, setEnvoi] = useState(false)

  if (!chargement && estConnecte) {
    return <Navigate to={emplacement.state?.depuis ?? (estVendeur ? '/vendeur' : '/')} replace />
  }

  function valider() {
    const e = {}
    if (!validerNom(nom)) e.nom = 'Entrez votre nom (2 lettres minimum).'
    if (!normaliserTelephone(telephone)) {
      e.telephone = 'Entrez les 8 chiffres de votre numéro, par exemple 90 12 34 56.'
    }
    if (motDePasse.length < LONGUEUR_MINIMALE_MOT_DE_PASSE) {
      e.motDePasse = `Le mot de passe doit contenir au moins ${LONGUEUR_MINIMALE_MOT_DE_PASSE} caractères.`
    }
    if (confirmation !== motDePasse) e.confirmation = 'Les deux mots de passe ne sont pas identiques.'
    return e
  }

  async function soumettre(evenement) {
    evenement.preventDefault()
    setErreurGenerale('')
    const problemes = valider()
    setErreurs(problemes)
    if (Object.keys(problemes).length > 0) return

    setEnvoi(true)
    try {
      await inscrire({ nom, telephone: normaliserTelephone(telephone), motDePasse })
    } catch (e) {
      setErreurGenerale(e.message)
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
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Créer un compte</h1>
        <p className="mt-1 text-slate-600">
          Votre numéro permet au vendeur de vous joindre pour la livraison.
        </p>

        <form onSubmit={soumettre} className="mt-6 space-y-4" noValidate>
          <Champ
            label="Votre nom"
            autoComplete="name"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            erreur={erreurs.nom}
          />
          <Champ
            label="Numéro de téléphone"
            prefixe="+228"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="90 12 34 56"
            value={telephone}
            onChange={(e) => setTelephone(e.target.value)}
            erreur={erreurs.telephone}
          />
          <Champ
            label="Mot de passe"
            type="password"
            autoComplete="new-password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            erreur={erreurs.motDePasse}
          />
          <Champ
            label="Confirmer le mot de passe"
            type="password"
            autoComplete="new-password"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            erreur={erreurs.confirmation}
          />
          <MessageErreur>{erreurGenerale}</MessageErreur>
          <Bouton type="submit" enChargement={envoi} className="w-full">
            Créer mon compte
          </Bouton>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Déjà un compte ?{' '}
          <Link to="/connexion" state={emplacement.state} className="font-semibold text-[#0b4f6c]">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  )
}