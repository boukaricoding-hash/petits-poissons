import { Link } from 'react-router-dom'
import Bouton from '../../composants/commun/Bouton.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import LignePanier from '../../composants/panier/LignePanier.jsx'
import ResumeCommande from '../../composants/panier/ResumeCommande.jsx'
import { useLignesPanier } from '../../crochets/useLignesPanier'
import { usePanier } from '../../crochets/usePanier'

export default function Panier() {
  const { lignes: lignesPanier, definirQuantite, retirer } = usePanier()
  const { lignes, sousTotal, nombreProblemes, chargement, erreur } = useLignesPanier()

  if (lignesPanier.length === 0) {
    return (
      <div className="mx-auto max-w-sm px-4 py-12 text-center">
        <p className="text-5xl" aria-hidden="true">
          🛒
        </p>
        <h1 className="mt-3 text-xl font-bold text-marine">Votre panier est vide</h1>
        <p className="mt-1 text-gray-600">Ajoutez des poissons depuis le catalogue.</p>
        <Link
          to="/catalogue"
          className="mt-6 flex min-h-12 items-center justify-center rounded-xl bg-marine font-semibold text-white"
        >
          Voir le catalogue
        </Link>
      </div>
    )
  }

  if (chargement) return <Chargement message="Mise à jour de votre panier…" />

  if (erreur) {
    return (
      <div className="mx-auto max-w-sm px-4 py-10">
        <MessageErreur>{erreur}</MessageErreur>
      </div>
    )
  }

  function changer(ligne, delta) {
    const minimum = ligne.variante.quantite_minimale
    const maximum = Math.min(ligne.variante.quantite_maximale ?? Infinity, ligne.variante.stock)
    definirQuantite(ligne.varianteId, Math.max(minimum, Math.min(maximum, ligne.quantite + delta)))
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-32 pt-4">
      <h1 className="text-xl font-bold text-marine">Votre panier</h1>

      <ul className="mt-3 space-y-3">
        {lignes.map((ligne) => (
          <LignePanier
            key={ligne.varianteId}
            ligne={ligne}
            onChanger={(delta) => changer(ligne, delta)}
            onRetirer={() => retirer(ligne.varianteId)}
          />
        ))}
      </ul>

      <div className="mt-4">
        <ResumeCommande sousTotal={sousTotal} total={sousTotal} />
        <p className="mt-2 text-xs text-gray-500">
          Les frais de livraison et les codes promo s’ajoutent à l’étape suivante.
        </p>
      </div>

      {nombreProblemes > 0 ? (
        <div className="mt-4 space-y-2">
          <p className="text-sm font-medium text-red-600">
            Retirez ou corrigez les produits signalés en rouge pour continuer.
          </p>
          <Bouton disabled className="w-full">
            Valider la commande
          </Bouton>
        </div>
      ) : (
        <Link
          to="/commande"
          className="mt-4 flex min-h-12 items-center justify-center rounded-xl bg-marine text-base font-semibold text-white"
        >
          Valider la commande
        </Link>
      )}
    </div>
  )
}
