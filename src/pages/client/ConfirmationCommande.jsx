import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import BadgeStatut from '../../composants/commun/BadgeStatut.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import ResumeCommande from '../../composants/panier/ResumeCommande.jsx'
import { chargerCommande, suivreCommande } from '../../services/serviceCommandes'
import { formaterPrix } from '../../utilitaires/formaterPrix'

export default function ConfirmationCommande() {
  const { id } = useParams()
  const [version, setVersion] = useState(0)
  const [etat, setEtat] = useState({ id: null, commande: null, erreur: '' })

  useEffect(() => {
    let annule = false
    chargerCommande(id)
      .then((commande) => {
        if (!annule) setEtat({ id, commande, erreur: '' })
      })
      .catch((e) => {
        if (!annule) {
          // Simple rechargement rate : on garde la commande deja affichee
          setEtat((precedent) =>
            precedent.id === id && precedent.commande
              ? precedent
              : { id, commande: null, erreur: e.message }
          )
        }
      })
    return () => {
      annule = true
    }
  }, [id, version])

  // Temps reel : le statut se met a jour des que le vendeur le change
  const idCommande = etat.commande?.id ?? null
  useEffect(() => {
    if (!idCommande) return undefined
    return suivreCommande(idCommande, () => setVersion((v) => v + 1))
  }, [idCommande])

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

        <div className="mt-3 flex items-center justify-center gap-2 text-sm text-gray-700">
          <span>Statut :</span>
          <BadgeStatut statut={commande.statut} />
        </div>
        <p className="mt-1 text-xs text-gray-500">Le statut se met à jour automatiquement.</p>
        <Link to="/mes-commandes" className="mt-2 inline-block text-sm font-semibold text-marine-clair">
          Voir toutes mes commandes
        </Link>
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

      {commande.statut === 'en_attente' && (
        <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Et maintenant ?</p>
          <p className="mt-1">
            Payez {formaterPrix(commande.total_final)} avant la livraison (
            {commande.mode_paiement === 'mobile_money' ? 'mobile money' : 'espèces'}), puis dites-le au
            vendeur dans le chat. Il confirmera votre paiement et préparera votre commande.
          </p>
        </div>
      )}

      <div className="mt-6 space-y-3">
        <Link
          to={`/messages?commande=${commande.id}`}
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