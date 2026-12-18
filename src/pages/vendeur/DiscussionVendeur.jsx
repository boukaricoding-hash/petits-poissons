import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Bouton from '../../composants/commun/Bouton.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import EcranPlein from '../../composants/discussion/EcranPlein.jsx'
import FilDiscussion from '../../composants/discussion/FilDiscussion.jsx'
import { infosStatut } from '../../configuration/statutsCommande.js'
import { useAuthentification } from '../../crochets/useAuthentification.js'
import { useDonnees } from '../../crochets/useDonnees.js'
import {
  chargerCommandesDuClient,
  chargerConversation,
  lierCommande,
} from '../../services/serviceDiscussion.js'
import { afficherTelephone } from '../../utilitaires/validations.js'

// Barre sous l'en-tete : choisir la commande dont on parle avec ce client
function BarreCommande({ conversation, onChange }) {
  const clientId = conversation.client_id
  const chargeur = useCallback(() => chargerCommandesDuClient(clientId), [clientId])
  const { donnees } = useDonnees(chargeur)
  const [erreur, setErreur] = useState('')

  async function changer(evenement) {
    setErreur('')
    try {
      await lierCommande(conversation.id, evenement.target.value || null)
      onChange()
    } catch (e) {
      setErreur(e.message)
    }
  }

  return (
    <div className="shrink-0 border-b border-slate-200 bg-white px-3 py-2">
      <div className="mx-auto flex max-w-xl items-center gap-2">
        <label htmlFor="lien-commande" className="shrink-0 text-xs text-slate-600">
          Commande liée
        </label>
        <select
          id="lien-commande"
          value={conversation.commande_id ?? ''}
          onChange={changer}
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2 text-base outline-none focus:border-[#0b4f6c]"
        >
          <option value="">Aucune</option>
          {(donnees ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.numero} · {infosStatut(c.statut).libelle}
            </option>
          ))}
        </select>
        {conversation.commande_id && (
          <Link
            to={`/vendeur/commandes/${conversation.commande_id}`}
            className="shrink-0 text-sm font-semibold text-[#1d7ea6]"
          >
            Voir
          </Link>
        )}
      </div>
      {erreur && <p className="mx-auto mt-1 max-w-xl text-xs text-red-600">{erreur}</p>}
    </div>
  )
}

// Discussion du vendeur avec un client
export default function DiscussionVendeur() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { utilisateur } = useAuthentification()
  const chargeur = useCallback(() => chargerConversation(id), [id])
  const { donnees: conversation, chargement, erreur, recharger } = useDonnees(chargeur)

  const retour = () => navigate('/vendeur/messages')

  if (chargement) {
    return (
      <EcranPlein>
        <Chargement message="Ouverture de la discussion…" />
      </EcranPlein>
    )
  }

  if (!conversation) {
    return (
      <EcranPlein>
        <div className="w-full max-w-sm space-y-3">
          <MessageErreur>{erreur || 'Cette discussion est introuvable.'}</MessageErreur>
          <Bouton onClick={retour} className="w-full">
            Retour aux messages
          </Bouton>
        </div>
      </EcranPlein>
    )
  }

  return (
    <FilDiscussion
      key={conversation.id}
      conversationId={conversation.id}
      clientId={conversation.client_id}
      moi={utilisateur?.id ?? null}
      titre={conversation.client?.nom || 'Client'}
      sousTitre={afficherTelephone(conversation.client?.telephone)}
      onRetour={retour}
      entete={<BarreCommande conversation={conversation} onChange={recharger} />}
      texteVide="Aucun message pour le moment. Écrivez au client pour commencer."
    />
  )
}