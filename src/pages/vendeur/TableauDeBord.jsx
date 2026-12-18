import { Link } from 'react-router-dom'
import Bouton from '../../composants/commun/Bouton.jsx'
import CarteStatistique from '../../composants/commun/CarteStatistique.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import { useTableauDeBord } from '../../crochets/useTableauDeBord.js'
import { formaterPrix } from '../../utilitaires/formaterPrix.js'

export default function TableauDeBord() {
  const { statistiques, chargement, erreur, recharger } = useTableauDeBord()

  if (chargement) return <Chargement message="Chargement du tableau de bord…" />

  if (!statistiques) {
    return (
      <div className="mx-auto max-w-xl space-y-3 px-4 py-6">
        <MessageErreur>{erreur || 'Impossible de charger le tableau de bord.'}</MessageErreur>
        <Bouton onClick={recharger} className="w-full">
          Réessayer
        </Bouton>
      </div>
    )
  }

  const aTraiter = statistiques.enAttente + statistiques.paiementConfirme
  const suivi = [
    { libelle: 'En attente de paiement', valeur: statistiques.enAttente },
    { libelle: 'Paiement confirmé, à préparer', valeur: statistiques.paiementConfirme },
    { libelle: 'En préparation', valeur: statistiques.enPreparation },
    { libelle: 'En livraison', valeur: statistiques.enLivraison },
  ]

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 pb-6 pt-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#0b4f6c]">Tableau de bord</h1>
        <button
          type="button"
          onClick={recharger}
          className="rounded-lg border border-[#0b4f6c] bg-white px-3 py-1.5 text-sm font-medium text-[#0b4f6c]"
        >
          Actualiser
        </button>
      </div>

      {erreur && <MessageErreur>{erreur}</MessageErreur>}

      <div className="grid grid-cols-2 gap-3">
        <CarteStatistique
          libelle="Commandes du jour"
          valeur={statistiques.commandesDuJour}
          aide="Hors commandes annulées"
        />
        <CarteStatistique
          libelle="À traiter"
          valeur={aTraiter}
          aide={`dont ${statistiques.enAttente} en attente de paiement`}
        />
        <CarteStatistique
          libelle="Chiffre d’affaires du jour"
          valeur={formaterPrix(statistiques.chiffreAffairesJour)}
          aide="Livraison comprise"
        />
        <CarteStatistique
          libelle="Bénéfice estimé du jour"
          valeur={formaterPrix(statistiques.beneficeJour)}
          aide="Hors livraison"
          accent
        />
      </div>

      <section className="rounded-xl bg-white p-4">
        <h2 className="font-bold text-[#0b4f6c]">Suivi des commandes</h2>
        <ul className="mt-2 divide-y divide-slate-100">
          {suivi.map((ligne) => (
            <li key={ligne.libelle} className="flex items-center justify-between py-2 text-sm">
              <span className="text-slate-700">{ligne.libelle}</span>
              <span className="text-lg font-bold text-slate-900">{ligne.valeur}</span>
            </li>
          ))}
        </ul>
        <Link
          to="/vendeur/commandes"
          className="mt-3 flex min-h-12 items-center justify-center rounded-xl bg-[#0b4f6c] font-semibold text-white"
        >
          Voir toutes les commandes
        </Link>
      </section>

      <p className="text-xs text-slate-500">
        Bénéfice estimé = produits vendus − coût d’achat − remises. Les frais de livraison ne sont
        pas comptés. Les chiffres se mettent à jour en direct.
      </p>
    </div>
  )
}