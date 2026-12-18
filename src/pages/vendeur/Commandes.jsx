import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BadgeStatut from '../../composants/commun/BadgeStatut.jsx'
import Champ from '../../composants/commun/Champ.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import {
  LIBELLES_ETAT_PAIEMENT,
  LIBELLES_MODE_PAIEMENT,
  LISTE_FILTRES,
} from '../../configuration/statutsCommande.js'
import { useCommandesVendeur } from '../../crochets/useCommandesVendeur.js'
import { formaterDateHeure } from '../../utilitaires/dates.js'
import { formaterPrix } from '../../utilitaires/formaterPrix.js'

const LIMITE_AFFICHEE = 200

export default function Commandes() {
  const [statut, setStatut] = useState('')
  const [recherche, setRecherche] = useState('')
  const [rechercheEnvoyee, setRechercheEnvoyee] = useState('')

  // On attend la fin de la frappe avant de lancer la recherche
  useEffect(() => {
    const minuteur = setTimeout(() => setRechercheEnvoyee(recherche), 400)
    return () => clearTimeout(minuteur)
  }, [recherche])

  const { commandes, chargement, erreur } = useCommandesVendeur({
    statut,
    recherche: rechercheEnvoyee,
  })

  return (
    <div className="mx-auto max-w-xl px-4 pb-6 pt-4">
      <h1 className="text-xl font-bold text-[#0b4f6c]">Commandes</h1>

      <Champ
        className="mt-3"
        label="Rechercher"
        type="search"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        placeholder="Numéro, nom, téléphone (sans espaces)"
        autoComplete="off"
      />

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        {LISTE_FILTRES.map((filtre) => (
          <button
            key={filtre.valeur || 'toutes'}
            type="button"
            onClick={() => setStatut(filtre.valeur)}
            aria-pressed={statut === filtre.valeur}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium ${
              statut === filtre.valeur
                ? 'border-[#0b4f6c] bg-[#0b4f6c] text-white'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {filtre.libelle}
          </button>
        ))}
      </div>

      {chargement && <Chargement message="Chargement des commandes…" />}

      {!chargement && erreur && (
        <div className="mt-3">
          <MessageErreur>{erreur}</MessageErreur>
        </div>
      )}

      {!chargement && !erreur && commandes.length === 0 && (
        <p className="mt-8 text-center text-slate-600">Aucune commande trouvée.</p>
      )}

      {!chargement && commandes.length > 0 && (
        <>
          <ul className="mt-3 space-y-2">
            {commandes.map((commande) => (
              <li key={commande.id}>
                <Link
                  to={`/vendeur/commandes/${commande.id}`}
                  className="block rounded-xl bg-white p-3 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0b4f6c]">{commande.numero}</span>
                    <BadgeStatut statut={commande.statut} />
                  </div>
                  <p className="mt-1 text-sm text-slate-700">
                    {commande.nom_client || 'Client'} · {commande.adresse_quartier}
                  </p>
                  <div className="mt-1 flex items-center justify-between text-sm">
                    <span className="text-slate-500">{formaterDateHeure(commande.cree_le)}</span>
                    <span className="font-semibold text-slate-900">
                      {formaterPrix(commande.total_final)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {LIBELLES_ETAT_PAIEMENT[commande.etat_paiement] ?? ''} ·{' '}
                    {LIBELLES_MODE_PAIEMENT[commande.mode_paiement] ?? ''}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
          {commandes.length >= LIMITE_AFFICHEE && (
            <p className="mt-3 text-center text-xs text-slate-500">
              Les {LIMITE_AFFICHEE} commandes les plus récentes sont affichées. Affinez avec la
              recherche ou un filtre.
            </p>
          )}
        </>
      )}
    </div>
  )
}