import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import BadgeStatut from '../../composants/commun/BadgeStatut.jsx'
import Bouton from '../../composants/commun/Bouton.jsx'
import Champ from '../../composants/commun/Champ.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import Modale from '../../composants/commun/Modale.jsx'
import ModaleAnnulation from '../../composants/commun/ModaleAnnulation.jsx'
import ResumeCommande from '../../composants/panier/ResumeCommande.jsx'
import {
  actionSuivante,
  estAnnulable,
  infosStatut,
  LIBELLES_ETAT_PAIEMENT,
  LIBELLES_MODE_PAIEMENT,
} from '../../configuration/statutsCommande.js'
import { useDetailCommandeVendeur } from '../../crochets/useDetailCommandeVendeur.js'
import { formaterDateHeure } from '../../utilitaires/dates.js'
import { formaterPrix } from '../../utilitaires/formaterPrix.js'
import { afficherTelephone } from '../../utilitaires/validations.js'

function Section({ titre, children }) {
  return (
    <section className="rounded-xl bg-white p-4">
      <h2 className="font-bold text-[#0b4f6c]">{titre}</h2>
      <div className="mt-2 text-sm text-slate-700">{children}</div>
    </section>
  )
}

export default function DetailCommande() {
  const { id } = useParams()
  const {
    commande,
    chargement,
    erreur,
    actionEnCours,
    erreurAction,
    effacerErreur,
    confirmer,
    avancer,
    annuler,
  } = useDetailCommandeVendeur(id)

  const [paiementOuvert, setPaiementOuvert] = useState(false)
  const [annulationOuverte, setAnnulationOuverte] = useState(false)
  const [reference, setReference] = useState('')
  const [info, setInfo] = useState('')

  async function lancerAction(action) {
    setInfo('')
    effacerErreur()
    if (action.type === 'paiement') {
      setPaiementOuvert(true)
      return
    }
    const resultat = await avancer(action.statutCible)
    if (resultat) {
      setInfo(`Commande passée au statut « ${infosStatut(action.statutCible).libelle} ».`)
    }
  }

  async function validerPaiement(evenement) {
    evenement.preventDefault()
    const resultat = await confirmer(reference)
    if (resultat) {
      setPaiementOuvert(false)
      setReference('')
      setInfo('Paiement confirmé.')
    }
  }

  function ouvrirAnnulation() {
    setInfo('')
    effacerErreur()
    setAnnulationOuverte(true)
  }

  async function validerAnnulation(motif, remettreEnStock) {
    const resultat = await annuler(motif, remettreEnStock)
    if (resultat) {
      setAnnulationOuverte(false)
      setInfo(
        resultat.a_rembourser
          ? `Commande annulée. Pensez à rembourser ${formaterPrix(resultat.montant)} au client.`
          : 'Commande annulée.'
      )
    }
  }

  if (chargement) return <Chargement message="Chargement de la commande…" />

  if (!commande) {
    return (
      <div className="mx-auto max-w-sm px-4 py-12 text-center">
        <p className="text-slate-700">{erreur || 'Cette commande est introuvable.'}</p>
        <Link to="/vendeur/commandes" className="mt-4 inline-block font-semibold text-[#1d7ea6]">
          ← Retour aux commandes
        </Link>
      </div>
    )
  }

  const action = actionSuivante(commande.statut)
  const motifAnnulation = commande.annulations?.[0]?.motif ?? ''
  const modalOuverte = paiementOuvert || annulationOuverte

  return (
    <div className="mx-auto max-w-xl space-y-3 px-4 pb-8 pt-4">
      <Link to="/vendeur/commandes" className="text-sm font-medium text-[#1d7ea6]">
        ← Commandes
      </Link>

      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[#0b4f6c]">{commande.numero}</h1>
          <p className="text-sm text-slate-500">Passée le {formaterDateHeure(commande.cree_le)}</p>
        </div>
        <BadgeStatut statut={commande.statut} />
      </div>

      {info && (
        <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {info}
        </p>
      )}
      {!modalOuverte && <MessageErreur>{erreurAction}</MessageErreur>}

      {commande.statut === 'annulee' && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          Commande annulée{motifAnnulation ? ` : ${motifAnnulation}` : '.'}
        </p>
      )}

      {(action || estAnnulable(commande.statut)) && (
        <div className="space-y-2 rounded-xl bg-white p-4">
          {action && (
            <Bouton
              onClick={() => lancerAction(action)}
              enChargement={actionEnCours && !modalOuverte}
              className="w-full"
            >
              {action.libelle}
            </Bouton>
          )}
          {estAnnulable(commande.statut) && (
            <Bouton
              variante="secondaire"
              onClick={ouvrirAnnulation}
              disabled={actionEnCours}
              className="w-full !border-red-600 !text-red-600"
            >
              Annuler la commande
            </Bouton>
          )}
        </div>
      )}

      <Link
        to={`/vendeur/messages?commande=${commande.id}`}
        className="flex min-h-12 items-center justify-center rounded-xl border border-[#0b4f6c] bg-white font-semibold text-[#0b4f6c]"
      >
        Discuter avec le client
      </Link>

      <Section titre="Client">
        <p className="font-medium text-slate-900">{commande.nom_client || 'Client'}</p>
        {commande.telephone_client && (
          <a
            href={`tel:${commande.telephone_client}`}
            className="font-semibold text-[#1d7ea6]"
          >
            {afficherTelephone(commande.telephone_client)}
          </a>
        )}
      </Section>

      <Section titre="Livraison">
        <p className="font-medium text-slate-900">{commande.adresse_quartier}</p>
        {commande.adresse_repere && <p>Repère : {commande.adresse_repere}</p>}
        {commande.adresse_details && <p>Précisions : {commande.adresse_details}</p>}
        {commande.creneau_souhaite && <p>Créneau souhaité : {commande.creneau_souhaite}</p>}
        {commande.note_client && (
          <p className="mt-2 rounded-lg bg-amber-50 p-2 text-amber-900">
            Note du client : {commande.note_client}
          </p>
        )}
      </Section>

      <Section titre="Produits">
        <ul className="space-y-2">
          {commande.lignes_commande.map((ligne) => (
            <li key={ligne.id} className="border-b border-slate-100 pb-2 last:border-0 last:pb-0">
              <div className="flex justify-between gap-3">
                <span className="font-medium text-slate-900">
                  {ligne.quantite} × {ligne.nom_produit}
                  {ligne.nom_variante ? ` (${ligne.nom_variante})` : ''}
                </span>
                <span className="shrink-0 font-semibold">{formaterPrix(ligne.total_ligne)}</span>
              </div>
              <p className="text-xs text-slate-500">
                Prix unitaire {formaterPrix(ligne.prix_unitaire)} · Achat{' '}
                {formaterPrix(ligne.prixAchat)} · Bénéfice {formaterPrix(ligne.beneficeLigne)}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <ResumeCommande
        sousTotal={Number(commande.total_produits)}
        frais={Number(commande.frais_livraison)}
        remise={Number(commande.remise)}
        total={Number(commande.total_final)}
      />

      {commande.statut !== 'annulee' && (
        <div
          className={`rounded-xl p-4 text-sm ${
            commande.benefice >= 0 ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'
          }`}
        >
          <p className="font-semibold">Bénéfice estimé : {formaterPrix(commande.benefice)}</p>
          <p className="mt-1 text-xs">
            Produits vendus − coût d’achat − remise (la livraison n’est pas comptée).
          </p>
        </div>
      )}

      <Section titre="Paiement">
        <p>
          Mode : {LIBELLES_MODE_PAIEMENT[commande.mode_paiement] ?? commande.mode_paiement}
        </p>
        <p>État : {LIBELLES_ETAT_PAIEMENT[commande.etat_paiement] ?? commande.etat_paiement}</p>
        {commande.paiements.map((paiement) => (
          <p key={paiement.id} className="mt-1 text-xs text-slate-500">
            {formaterPrix(paiement.montant)} confirmé le {formaterDateHeure(paiement.confirme_le)}
            {paiement.reference ? ` · Réf. ${paiement.reference}` : ''}
          </p>
        ))}
      </Section>

      <Section titre="Historique">
        <ol className="space-y-2">
          {commande.historique_statuts.map((etape) => (
            <li key={etape.id} className="flex justify-between gap-3">
              <span>
                <span className="font-medium text-slate-900">
                  {infosStatut(etape.nouveau_statut).libelle}
                </span>
                {etape.raison && <span className="block text-xs text-slate-500">{etape.raison}</span>}
              </span>
              <span className="shrink-0 text-xs text-slate-500">
                {formaterDateHeure(etape.cree_le)}
              </span>
            </li>
          ))}
        </ol>
      </Section>

      <Modale
        ouverte={paiementOuvert}
        onFermer={() => setPaiementOuvert(false)}
        titre="Confirmer le paiement"
      >
        <form onSubmit={validerPaiement} noValidate className="space-y-3">
          <p className="text-sm text-slate-700">
            Vous confirmez avoir reçu {formaterPrix(commande.total_final)} (
            {LIBELLES_MODE_PAIEMENT[commande.mode_paiement] ?? commande.mode_paiement}) pour la
            commande {commande.numero}.
          </p>
          <Champ
            label="Référence du paiement (facultatif)"
            placeholder="Numéro de transaction mobile money"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            autoComplete="off"
          />
          <MessageErreur>{erreurAction}</MessageErreur>
          <div className="grid grid-cols-2 gap-2">
            <Bouton variante="secondaire" onClick={() => setPaiementOuvert(false)} disabled={actionEnCours}>
              Retour
            </Bouton>
            <Bouton type="submit" enChargement={actionEnCours}>
              Confirmer
            </Bouton>
          </div>
        </form>
      </Modale>

      {annulationOuverte && (
        <ModaleAnnulation
          numero={commande.numero}
          payee={commande.etat_paiement === 'paye'}
          enChargement={actionEnCours}
          erreur={erreurAction}
          onConfirmer={validerAnnulation}
          onFermer={() => setAnnulationOuverte(false)}
        />
      )}
    </div>
  )
}