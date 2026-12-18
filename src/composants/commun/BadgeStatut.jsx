import { infosStatut } from '../../configuration/statutsCommande.js'

// Pastille de couleur avec le statut d'une commande
export default function BadgeStatut({ statut }) {
  const { libelle, classes } = infosStatut(statut)
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${classes}`}>
      {libelle}
    </span>
  )
}