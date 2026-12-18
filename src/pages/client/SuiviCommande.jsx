import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import BadgeStatut from '../../composants/commun/BadgeStatut.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import ResumeCommande from '../../composants/panier/ResumeCommande.jsx'
import {
  infosStatut,
  LIBELLES_ETAT_PAIEMENT,
  LIBELLES_MODE_PAIEMENT,
} from '../../configuration/statutsCommande.js'
import { chargerSuiviCommande, suivreCommande } from '../../services/serviceCommandes'
import { formaterDateHeure } from '../../utilitaires/dates.js'
import { formaterPrix } from '../../utilitaires/formaterPrix'

const ETAPES = ['en_attente', 'paiement_confirme', 'en_preparation', 'en_livraison', 'livree']

export default function SuiviCommande() {
  const { id } = useParams()
  const [version, setVersion] = useState(0)
  const [etat, setEtat] = useState({ id: null, commande: null, erreur: '' })

  useEffect(() => {
    let annule = false
    chargerSuiviCommande(id)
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

  // Temps reel : les etapes se mettent a jour des que le vendeur change le statut
  const idCommande = etat.commande?.id ?? null
  useEffect(() => {
    if (!idCommande) return undefined
    return suivreCommande(idCommande, () => setVersion((v) => v + 1))
  }, [idCommande])

  if (etat.id !== id) return <Chargement message="Chargement de la commande…" />

  const { commande, erreur } = etat

  if (erreur || !commande) {
    return (
      <div className="mx-auto max-w-sm px-4 py-12 text-center">
        <p className="text-gray-700">{erreur || 'Cette commande est introuvable.'}</p>
        <Link to="/mes-commandes" className="mt-4 inline-block font-semibold text-marine-clair">
          ← Mes commandes
        </Link>
      </div>
    )
  }

  // Date de la premiere fois ou la commande est passee dans chaque statut
  const dates = {}
  for (const etape of commande.historique_statuts) {
    if (!dates[etape.nouveau_statut]) dates[etape.nouveau_statut] = etape.cree_le
  }
  const indexActuel = ETAPES.indexOf(commande.statut)
  const annulation = commande.annulations?.[0] ?? null

  return (
    <div className="mx-auto max-w-xl space-y-3 px-4 pb-32 pt-4">
      <Link to="/mes-commandes" className="text-sm font-medium text-marine-clair">
        ← Mes commandes
      </Link>

      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-marine">{commande.numero}</h1>
          <p className="text-sm text-gray-500">Passée le {formaterDateHeure(commande.cree_le)}</p>
        </div>
        <BadgeStatut statut={commande.statut} />
      </div>
      <p className="text-xs text-gray-500">Le suivi se met à jour automatiquement.</p>

      {commande.statut === 'annulee' ? (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">Commande annulée</p>
          {annulation?.motif && <p className="mt-1">Motif : {annulation.motif}</p>}
          {dates.annulee && (
            <p className="mt-1 text-xs">Le {formaterDateHeure(dates.annulee)}</p>
          )}
          {commande.etat_paiement === 'rembourse' && (
            <p className="mt-2">
              Votre paiement sera remboursé : le vendeur vous contactera dans le chat.
            </p>
          )}
        </div>
      ) : (
        <section className="rounded-xl bg-white p-4">
          <h2 className="font-bold text-marine">Suivi</h2>
          <ol className="mt-3 space-y-3">
            {ETAPES.map((etape, i) => {
              const faite = i <= indexActuel
              const actuelle = i === indexActuel
              return (
                <li key={etape} className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      faite ? 'bg-emerald-600 text-white' : 'border-2 border-gray-300 text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                  <span className="flex-1">
                    <span
                      className={`block ${
                        actuelle
                          ? 'font-bold text-marine'
                          : faite
                            ? 'text-gray-800'
                            : 'text-gray-400'
                      }`}
                    >
                      {infosStatut(etape).libelle}
                      {actuelle && etape !== 'livree' ? ' · en cours' : ''}
                    </span>
                    {dates[etape] && (
                      <span className="block text-xs text-gray-500">
                        {formaterDateHeure(dates[etape])}
                      </span>
                    )}
                  </span>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {commande.statut === 'en_attente' && (
        <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Et maintenant ?</p>
          <p className="mt-1">
            Payez {formaterPrix(commande.total_final)} avant la livraison (
            {commande.mode_paiement === 'mobile_money' ? 'mobile money' : 'espèces'}), puis dites-le au
            vendeur dans le chat. Il confirmera votre paiement et préparera votre commande.
          </p>
        </div>
      )}

      <section className="rounded-xl bg-white p-4 text-sm text-gray-700">
        <h2 className="font-bold text-marine">Produits</h2>
        <ul className="mt-2 space-y-1">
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
      </section>

      <ResumeCommande
        sousTotal={Number(commande.total_produits)}
        frais={Number(commande.frais_livraison)}
        remise={Number(commande.remise)}
        total={Number(commande.total_final)}
      />

      <section className="rounded-xl bg-white p-4 text-sm text-gray-700">
        <h2 className="font-bold text-marine">Livraison et paiement</h2>
        <p className="mt-2">
          Quartier : {commande.adresse_quartier}
          {commande.adresse_repere ? ` · ${commande.adresse_repere}` : ''}
        </p>
        {commande.creneau_souhaite && <p>Créneau souhaité : {commande.creneau_souhaite}</p>}
        <p>
          Paiement : {LIBELLES_MODE_PAIEMENT[commande.mode_paiement] ?? commande.mode_paiement} ·{' '}
          {LIBELLES_ETAT_PAIEMENT[commande.etat_paiement] ?? commande.etat_paiement}
        </p>
      </section>

      <Link
        to={`/messages?commande=${commande.id}`}
        className="flex min-h-12 items-center justify-center rounded-xl bg-marine font-semibold text-white"
      >
        Discuter avec le vendeur
      </Link>
    </div>
  )
}