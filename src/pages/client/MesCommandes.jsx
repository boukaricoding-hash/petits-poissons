import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BadgeStatut from '../../composants/commun/BadgeStatut.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import { useAuthentification } from '../../crochets/useAuthentification.js'
import { chargerMesCommandes, suivreMesCommandes } from '../../services/serviceCommandes'
import { formaterDateHeure } from '../../utilitaires/dates.js'
import { formaterPrix } from '../../utilitaires/formaterPrix'

// Resume court des produits : "2 x Sardines, 1 x Capitaine et 1 autre"
function resumerProduits(lignes) {
  const visibles = lignes.slice(0, 2).map((l) => `${l.quantite} × ${l.nom_produit}`)
  const restant = lignes.length - visibles.length
  if (restant > 0) visibles.push(`${restant} autre${restant > 1 ? 's' : ''}`)
  return visibles.join(', ')
}

export default function MesCommandes() {
  const { utilisateur } = useAuthentification()
  const idUtilisateur = utilisateur?.id ?? null
  const [version, setVersion] = useState(0)
  const [etat, setEtat] = useState({ id: null, commandes: [], erreur: '' })

  useEffect(() => {
    if (!idUtilisateur) return undefined
    let annule = false
    chargerMesCommandes(idUtilisateur)
      .then((commandes) => {
        if (!annule) setEtat({ id: idUtilisateur, commandes, erreur: '' })
      })
      .catch((e) => {
        if (!annule) {
          // Simple rechargement rate : on garde la liste deja affichee
          setEtat((precedent) => ({
            id: idUtilisateur,
            commandes: precedent.id === idUtilisateur ? precedent.commandes : [],
            erreur: e.message,
          }))
        }
      })
    return () => {
      annule = true
    }
  }, [idUtilisateur, version])

  // Temps reel : la liste se met a jour des qu'une de vos commandes change
  useEffect(() => {
    if (!idUtilisateur) return undefined
    return suivreMesCommandes(idUtilisateur, () => setVersion((v) => v + 1))
  }, [idUtilisateur])

  if (etat.id !== idUtilisateur) return <Chargement message="Chargement de vos commandes…" />

  const { commandes, erreur } = etat

  return (
    <div className="mx-auto max-w-xl px-4 pb-32 pt-4">
      <h1 className="text-xl font-bold text-marine">Mes commandes</h1>

      {erreur && (
        <div className="mt-3">
          <MessageErreur>{erreur}</MessageErreur>
        </div>
      )}

      {!erreur && commandes.length === 0 && (
        <div className="mt-10 text-center">
          <p className="text-gray-700">Vous n’avez pas encore passé de commande.</p>
          <Link
            to="/catalogue"
            className="mt-4 flex min-h-12 items-center justify-center rounded-xl bg-marine font-semibold text-white"
          >
            Voir le catalogue
          </Link>
        </div>
      )}

      {commandes.length > 0 && (
        <>
          <p className="mt-1 text-xs text-gray-500">Les statuts se mettent à jour automatiquement.</p>
          <ul className="mt-3 space-y-2">
            {commandes.map((commande) => (
              <li key={commande.id}>
                <Link
                  to={`/mes-commandes/${commande.id}`}
                  className="block rounded-xl bg-white p-3 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-marine">{commande.numero}</span>
                    <BadgeStatut statut={commande.statut} />
                  </div>
                  <p className="mt-1 text-sm text-gray-700">
                    {resumerProduits(commande.lignes_commande)}
                  </p>
                  <div className="mt-1 flex items-center justify-between text-sm">
                    <span className="text-gray-500">{formaterDateHeure(commande.cree_le)}</span>
                    <span className="font-semibold text-gray-900">
                      {formaterPrix(commande.total_final)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}