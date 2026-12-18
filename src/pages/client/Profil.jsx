import { useState } from 'react'
import { Link } from 'react-router-dom'
import Bouton from '../../composants/commun/Bouton.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import Modale from '../../composants/commun/Modale.jsx'
import { useAuthentification } from '../../crochets/useAuthentification.js'
import { afficherTelephone } from '../../utilitaires/validations.js'
import LiensInformations from '../../composants/commun/LiensInformations.jsx'

export default function Profil() {
  const { chargement, estConnecte, estVendeur, profil, utilisateur, deconnecter } =
    useAuthentification()
  const [modaleOuverte, setModaleOuverte] = useState(false)
  const [deconnexion, setDeconnexion] = useState(false)

  if (chargement) return <Chargement />

  if (!estConnecte) {
    return (
      <div className="mx-auto max-w-sm px-4 py-10 text-center">
        <h1 className="text-xl font-bold text-slate-900">Votre compte</h1>
        <p className="mt-2 text-slate-600">
          Connectez-vous pour commander, suivre vos commandes et discuter avec le vendeur.
        </p>
        <div className="mt-6 space-y-3">
          <Link
            to="/connexion"
            className="flex min-h-12 items-center justify-center rounded-xl bg-[#0b4f6c] font-semibold text-white"
          >
            Se connecter
          </Link>
          <Link
            to="/inscription"
            className="flex min-h-12 items-center justify-center rounded-xl border border-[#0b4f6c] bg-white font-semibold text-[#0b4f6c]"
          >
            Créer un compte
          </Link>
        </div>
        <LiensInformations />
      </div>
    )
  }

  const nom = profil?.nom ?? utilisateur?.user_metadata?.nom ?? 'Client'
  const telephone = profil?.telephone ?? utilisateur?.user_metadata?.telephone

  async function confirmerDeconnexion() {
    setDeconnexion(true)
    await deconnecter()
    setDeconnexion(false)
    setModaleOuverte(false)
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-8">
      <h1 className="text-xl font-bold text-slate-900">Votre compte</h1>

      <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
        <p className="text-lg font-semibold text-slate-900">{nom}</p>
        <p className="text-slate-600">{afficherTelephone(telephone)}</p>
      </div>

      <div className="mt-6 space-y-3">
        <Link
          to="/mes-commandes"
          className="flex min-h-12 items-center justify-center rounded-xl border border-[#0b4f6c] bg-white font-semibold text-[#0b4f6c]"
        >
          Mes commandes
        </Link>
        <Link
          to="/adresses"
          className="flex min-h-12 items-center justify-center rounded-xl border border-[#0b4f6c] bg-white font-semibold text-[#0b4f6c]"
        >
          Mes adresses
        </Link>
        <Link
          to="/favoris"
          className="flex min-h-12 items-center justify-center rounded-xl border border-[#0b4f6c] bg-white font-semibold text-[#0b4f6c]"
        >
          Mes favoris
        </Link>
        {estVendeur && (
          <Link
            to="/vendeur"
            className="flex min-h-12 items-center justify-center rounded-xl bg-[#0b4f6c] font-semibold text-white"
          >
            Aller à l'espace vendeur
          </Link>
        )}
        <Bouton variante="secondaire" className="w-full" onClick={() => setModaleOuverte(true)}>
          Se déconnecter
        </Bouton>
      </div>

      <LiensInformations />

      <Modale ouverte={modaleOuverte} onFermer={() => setModaleOuverte(false)} titre="Se déconnecter ?">
        <p className="text-slate-600">Vous devrez vous reconnecter pour commander.</p>
        <div className="mt-5 flex gap-3">
          <Bouton variante="secondaire" className="flex-1" onClick={() => setModaleOuverte(false)}>
            Annuler
          </Bouton>
          <Bouton variante="danger" className="flex-1" enChargement={deconnexion} onClick={confirmerDeconnexion}>
            Déconnecter
          </Bouton>
        </div>
      </Modale>
    </div>
  )
}