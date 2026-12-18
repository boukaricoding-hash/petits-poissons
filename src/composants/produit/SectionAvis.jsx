import { useState } from 'react'
import { Link } from 'react-router-dom'
import Bouton from '../commun/Bouton.jsx'
import MessageErreur from '../commun/MessageErreur.jsx'
import Etoiles from './Etoiles.jsx'
import { useAuthentification } from '../../crochets/useAuthentification.js'
import { ajouterAvis } from '../../services/serviceAvis'

function formaterDate(date) {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Avis des clients : visibles apres validation par le vendeur
export default function SectionAvis({ produitId, avis, recharger }) {
  const { estConnecte, utilisateur } = useAuthentification()
  const [note, setNote] = useState(0)
  const [commentaire, setCommentaire] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [envoye, setEnvoye] = useState(false)

  // Un avis non valide visible ici est forcement le tien : il est en attente
  const dejaEnAttente = avis.some((a) => !a.valide)

  async function soumettre(evenement) {
    evenement.preventDefault()
    setErreur('')
    if (note < 1) {
      setErreur('Choisissez une note de 1 à 5 étoiles.')
      return
    }
    setEnvoi(true)
    try {
      await ajouterAvis({
        idUtilisateur: utilisateur.id,
        idProduit: produitId,
        note,
        commentaire: commentaire.trim() || null,
      })
      setEnvoye(true)
      recharger()
    } catch (e) {
      setErreur(e.message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold text-marine">Avis des clients</h2>

      {avis.length === 0 ? (
        <p className="mt-2 text-sm text-gray-600">Aucun avis pour le moment.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {avis.map((a) => (
            <li key={a.id} className="rounded-xl bg-white p-3">
              <div className="flex items-center justify-between">
                <Etoiles note={a.note} />
                <span className="text-xs text-gray-500">{formaterDate(a.cree_le)}</span>
              </div>
              {a.commentaire && <p className="mt-1 text-sm text-gray-700">{a.commentaire}</p>}
              {!a.valide && (
                <p className="mt-1 text-xs font-semibold text-amber-600">En attente de validation</p>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 rounded-xl bg-white p-4">
        {!estConnecte && (
          <p className="text-sm text-gray-700">
            <Link
              to="/connexion"
              state={{ depuis: `/produit/${produitId}` }}
              className="font-semibold text-marine-clair"
            >
              Connectez-vous
            </Link>{' '}
            pour donner votre avis.
          </p>
        )}

        {estConnecte && (envoye || dejaEnAttente) && (
          <p className="text-sm text-gray-700">
            Merci ! Votre avis sera visible après validation par le vendeur.
          </p>
        )}

        {estConnecte && !envoye && !dejaEnAttente && (
          <form onSubmit={soumettre} noValidate>
            <p className="font-semibold text-marine">Donnez votre avis</p>
            <div className="mt-1 flex gap-1" role="radiogroup" aria-label="Note">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={note === n}
                  aria-label={`${n} sur 5`}
                  onClick={() => setNote(n)}
                  className={`size-11 text-3xl ${n <= note ? 'text-amber-500' : 'text-gray-300'}`}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Votre commentaire (facultatif)"
              aria-label="Votre commentaire"
              className="mt-2 w-full rounded-xl border border-gray-300 bg-white p-3 text-base outline-none focus:border-marine focus:ring-2 focus:ring-marine/30"
            />
            <div className="mt-2">
              <MessageErreur>{erreur}</MessageErreur>
            </div>
            <Bouton type="submit" enChargement={envoi} className="mt-3 w-full">
              Envoyer mon avis
            </Bouton>
          </form>
        )}
      </div>
    </section>
  )
}
