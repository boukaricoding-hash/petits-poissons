import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import { useDonnees } from '../../crochets/useDonnees.js'
import {
  chargerConversationsVendeur,
  estUuid,
  ouvrirConversationPourCommande,
  suivreConversations,
} from '../../services/serviceDiscussion.js'
import { formaterDateHeure } from '../../utilitaires/dates.js'
import { afficherTelephone } from '../../utilitaires/validations.js'

// /vendeur/messages?commande=<id> : ouvre la discussion du client de cette commande
function OuvertureCommande({ commandeId }) {
  const navigate = useNavigate()
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    let annule = false
    ouvrirConversationPourCommande(commandeId)
      .then((id) => {
        if (!annule) navigate(`/vendeur/messages/${id}`, { replace: true })
      })
      .catch((e) => {
        if (!annule) setErreur(e.message)
      })
    return () => {
      annule = true
    }
  }, [commandeId, navigate])

  if (erreur) {
    return (
      <div className="mx-auto max-w-sm space-y-3 px-4 py-10 text-center">
        <MessageErreur>{erreur}</MessageErreur>
        <Link to="/vendeur/commandes" className="inline-block font-semibold text-[#1d7ea6]">
          Retour aux commandes
        </Link>
      </div>
    )
  }
  return <Chargement message="Ouverture de la discussion…" />
}

// Liste des discussions, la plus recente en premier, avec le compteur de non lus
function ListeConversations() {
  const { donnees, chargement, erreur, recharger } = useDonnees(chargerConversationsVendeur)

  // Temps reel : un nouveau message ou une lecture met la liste a jour
  useEffect(() => {
    let minuteur = null
    const arreter = suivreConversations({}, () => {
      clearTimeout(minuteur)
      minuteur = setTimeout(recharger, 400)
    })
    return () => {
      clearTimeout(minuteur)
      arreter()
    }
  }, [recharger])

  const conversations = donnees ?? []

  return (
    <div className="mx-auto max-w-xl px-4 pb-6 pt-4">
      <h1 className="text-xl font-bold text-[#0b4f6c]">Messages</h1>
      <p className="mt-1 text-xs text-slate-500">La liste se met à jour automatiquement.</p>

      {chargement && <Chargement message="Chargement des discussions…" />}
      <div className="mt-3 empty:hidden">
        <MessageErreur>{erreur}</MessageErreur>
      </div>

      {!chargement && !erreur && conversations.length === 0 && (
        <p className="mt-8 text-center text-slate-600">Aucune discussion pour le moment.</p>
      )}

      {conversations.length > 0 && (
        <ul className="mt-3 space-y-2">
          {conversations.map((c) => (
            <li key={c.id}>
              <Link
                to={`/vendeur/messages/${c.id}`}
                className="block rounded-xl bg-white p-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <p
                    className={`truncate text-slate-900 ${c.non_lus_vendeur > 0 ? 'font-bold' : 'font-semibold'}`}
                  >
                    {c.client?.nom || 'Client'}
                  </p>
                  {c.non_lus_vendeur > 0 && (
                    <span className="flex min-w-6 shrink-0 items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-bold text-white">
                      {c.non_lus_vendeur}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 line-clamp-1 text-sm text-slate-600">{c.dernier_message}</p>
                <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    {afficherTelephone(c.client?.telephone)}
                    {c.commande?.numero ? ` · ${c.commande.numero}` : ''}
                  </span>
                  <span className="shrink-0">{formaterDateHeure(c.dernier_message_le)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function Discussions() {
  const [parametres] = useSearchParams()
  const commande = parametres.get('commande')
  if (estUuid(commande)) return <OuvertureCommande commandeId={commande} />
  return <ListeConversations />
}