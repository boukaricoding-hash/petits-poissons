import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Chargement from '../../composants/commun/Chargement.jsx'
import ResumeCommande from '../../composants/panier/ResumeCommande.jsx'
import { chargerCommande } from '../../services/serviceCommandes'
import { formaterPrix } from '../../utilitaires/formaterPrix'

export default function ConfirmationCommande() {
  const { id } = useParams()
  const [etat, setEtat] = useState({ id: null, commande: null, erreur: '' })

  useEffect(() => {
    let annule = false
    chargerCommande(id)
      .then((commande) => {
        if (!annule) setEtat({ id, commande, erreur: '' })
      })
      .catch((e) => {
        if (!annule) setEtat({ id, commande: null, erreur: e.message })
      })
    return () => {
      annule = true
    }
  }, [id])

  if (etat.id !== id) return <Chargement />

  const { commande, erreur } = etat

  if (erreur || !commande) {
    return (
      <div className="mx-auto max-w-sm px-4 py-12 text-center">
        <p className="text-gray-700">{erreur || 'Cette commande est introuvable.'}</p>
        <Link to="/" className="mt-4 inline-block font-semibold text-marine-clair">
          Retour à l’accueil
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-32 pt-8">
      <div className="text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-700">
          ✓
        </span>
        <h1 className="mt-3 text-2xl font-bold text-marine">Commande enregistrée</h1>
        <p className="mt-1 text-gray-600">Votre numéro de commande</p>
        <p className="text-2xl font-bold tracking-wide text-marine">{commande.numero}</p>
      </div>

      <ul className="mt-6 space-y-1 rounded-xl bg-white p-4 text-sm text-gray-700">
        {commande.lignes_commande.map((l) => (
          <li key={l.id} className="flex justify-between gap-3">
            <span>
              {l.quantite} × {l.nom_produit}
              {l.nom_variante ? ` (${l.nom_variante})` : ''}
            </span>
            <span className="shrink-0 font-medium">{formaterPrix(l.total_ligne)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3">
        <ResumeCommande
          sousTotal={Number(commande.total_produits)}
          frais={Number(commande.frais_livraison)}
          remise={Number(commande.remise)}
          total={Number(commande.total_final)}
        />
      </div>

      <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-semibold">Et maintenant ?</p>
        <p className="mt-1">
          Payez {formaterPrix(commande.total_final)} avant la livraison (
          {commande.mode_paiement === 'mobile_money' ? 'mobile money' : 'espèces'}), puis dites-le au
          vendeur dans le chat. Il confirmera votre paiement et préparera votre commande.
        </p>
      </div>

      <div className="mt-6 space-y-3">
        <Link
          to="/messages"
          className="flex min-h-12 items-center justify-center rounded-xl bg-marine font-semibold text-white"
        >
          Discuter avec le vendeur
        </Link>
        <Link
          to="/catalogue"
          className="flex min-h-12 items-center justify-center rounded-xl border border-marine bg-white font-semibold text-marine"
        >
          Continuer mes achats
        </Link>
      </div>
    </div>
  )
}
