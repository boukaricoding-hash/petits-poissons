import { useCallback } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Bouton from '../../composants/commun/Bouton.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import EcranPlein from '../../composants/discussion/EcranPlein.jsx'
import FilDiscussion from '../../composants/discussion/FilDiscussion.jsx'
import { useAuthentification } from '../../crochets/useAuthentification.js'
import { useDonnees } from '../../crochets/useDonnees.js'
import {
  chargerConversation,
  estUuid,
  ouvrirMaConversation,
} from '../../services/serviceDiscussion.js'

// Discussion du client avec le vendeur.
// /messages?commande=<id> lie la conversation a cette commande.
export default function Discussion() {
  const { utilisateur } = useAuthentification()
  const [parametres] = useSearchParams()
  const navigate = useNavigate()
  const emplacement = useLocation()
  const idUtilisateur = utilisateur?.id ?? null
  const commande = parametres.get('commande')

  const chargeurOuverture = useCallback(
    () => ouvrirMaConversation(estUuid(commande) ? commande : null),
    [commande]
  )
  const ouverture = useDonnees(chargeurOuverture)
  const conversationId = ouverture.donnees

  const chargeurDetails = useCallback(
    () => (conversationId ? chargerConversation(conversationId) : Promise.resolve(null)),
    [conversationId]
  )
  const details = useDonnees(chargeurDetails)

  function retour() {
    if (emplacement.key === 'default') navigate('/')
    else navigate(-1)
  }

  if (!conversationId && ouverture.erreur) {
    return (
      <EcranPlein>
        <div className="w-full max-w-sm space-y-3">
          <MessageErreur>{ouverture.erreur}</MessageErreur>
          <Bouton onClick={ouverture.recharger} className="w-full">
            Réessayer
          </Bouton>
          <Bouton variante="secondaire" onClick={retour} className="w-full">
            Retour
          </Bouton>
        </div>
      </EcranPlein>
    )
  }

  if (!conversationId) {
    return (
      <EcranPlein>
        <Chargement message="Ouverture de la discussion…" />
      </EcranPlein>
    )
  }

  const numero = details.donnees?.commande?.numero

  return (
    <FilDiscussion
      key={conversationId}
      conversationId={conversationId}
      clientId={idUtilisateur}
      moi={idUtilisateur}
      titre="Petits Poissons"
      sousTitre={numero ? `Commande ${numero}` : 'Discussion avec le vendeur'}
      onRetour={retour}
      peutEnvoyerCapture
      texteVide="Écrivez au vendeur pour commencer. Après votre paiement, envoyez-lui une capture ici."
    />
  )
}