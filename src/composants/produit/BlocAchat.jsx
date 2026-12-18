import { useState } from 'react'
import { Link } from 'react-router-dom'
import Bouton from '../commun/Bouton.jsx'
import { usePanier } from '../../crochets/usePanier'
import { etatProduit, texteStock } from '../../utilitaires/disponibilite'
import { formaterPrix } from '../../utilitaires/formaterPrix'
import { paliersTries, prixUnitairePourQuantite } from '../../utilitaires/prix'
import { variantesActives } from '../../utilitaires/produits'

function quantiteMaximale(variante) {
  return Math.min(variante.quantite_maximale ?? Infinity, variante.stock)
}

// Choix du format et de la quantite, prix degressifs, barre "Ajouter au panier"
export default function BlocAchat({ produit }) {
  const { ajouter } = usePanier()
  const variantes = variantesActives(produit)
  const etat = etatProduit(produit)
  const depart = variantes.find((v) => v.stock >= v.quantite_minimale) ?? variantes[0] ?? null
  const [varianteId, setVarianteId] = useState(depart?.id ?? null)
  const [quantite, setQuantite] = useState(depart?.quantite_minimale ?? 1)
  const [ajoute, setAjoute] = useState(false)

  if (variantes.length === 0) {
    return (
      <p className="mt-4 rounded-xl bg-white p-3 text-sm text-gray-600">
        Les prix de ce produit ne sont pas encore disponibles.
      </p>
    )
  }

  const variante = variantes.find((v) => v.id === varianteId) ?? variantes[0]
  const minimum = variante.quantite_minimale
  const maximum = quantiteMaximale(variante)
  const disponible = etat.commandable && variante.stock >= minimum
  const prixUnitaire = prixUnitairePourQuantite(variante, quantite)
  const paliers = paliersTries(variante)
  const stock = texteStock(variante)

  function choisir(v) {
    setVarianteId(v.id)
    setQuantite(v.quantite_minimale)
    setAjoute(false)
  }

  function changer(delta) {
    setQuantite(Math.max(minimum, Math.min(maximum, quantite + delta)))
    setAjoute(false)
  }

  function ajouterAuPanier() {
    ajouter(variante.id, quantite)
    setAjoute(true)
  }

  return (
    <>
      {!etat.commandable && (
        <p className="mt-4 rounded-xl bg-amber-100 p-3 text-sm font-medium text-amber-800">
          {etat.message}
        </p>
      )}

      <h2 className="mt-5 text-sm font-semibold uppercase tracking-wide text-gray-500">
        Choisissez votre format
      </h2>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {variantes.map((v) => {
          const choisie = v.id === variante.id
          const epuisee = v.stock <= 0
          return (
            <button
              key={v.id}
              type="button"
              disabled={epuisee}
              onClick={() => choisir(v)}
              aria-pressed={choisie}
              className={`rounded-xl border-2 p-3 text-left ${
                choisie ? 'border-marine bg-marine/10' : 'border-gray-200 bg-white'
              } ${epuisee ? 'opacity-50' : ''}`}
            >
              <span className="block font-semibold text-marine">{v.nom}</span>
              <span className="block text-sm text-gray-800">
                {formaterPrix(v.prix_vente)}
                {v.ancien_prix && (
                  <span className="ml-1 text-xs text-gray-400 line-through">
                    {formaterPrix(v.ancien_prix)}
                  </span>
                )}
              </span>
              {epuisee && <span className="block text-xs font-semibold text-red-600">Épuisé</span>}
            </button>
          )
        })}
      </div>

      <p className={`mt-3 text-sm font-medium ${stock.classes}`}>{stock.texte}</p>

      <div className="mt-3 flex items-center justify-between rounded-xl bg-white p-3">
        <span className="font-medium text-gray-700">Quantité</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => changer(-1)}
            disabled={quantite <= minimum}
            aria-label="Diminuer la quantité"
            className="flex size-11 items-center justify-center rounded-full border border-gray-300 text-2xl disabled:opacity-40"
          >
            −
          </button>
          <span className="w-8 text-center text-lg font-bold" aria-live="polite">
            {quantite}
          </span>
          <button
            type="button"
            onClick={() => changer(1)}
            disabled={quantite >= maximum}
            aria-label="Augmenter la quantité"
            className="flex size-11 items-center justify-center rounded-full border border-gray-300 text-2xl disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>
      {(minimum > 1 || variante.quantite_maximale) && (
        <p className="mt-1 text-xs text-gray-500">
          {minimum > 1 ? `Minimum ${minimum}` : ''}
          {minimum > 1 && variante.quantite_maximale ? ' · ' : ''}
          {variante.quantite_maximale ? `Maximum ${variante.quantite_maximale}` : ''}
        </p>
      )}

      {paliers.length > 0 && (
        <div className="mt-3 rounded-xl bg-white p-3">
          <p className="text-sm font-semibold text-marine">Prix dégressifs</p>
          <ul className="mt-1 space-y-1 text-sm text-gray-700">
            {paliers.map((p) => (
              <li
                key={p.id}
                className={quantite >= p.quantite_a_partir_de ? 'font-semibold text-emerald-700' : ''}
              >
                À partir de {p.quantite_a_partir_de} : {formaterPrix(p.prix_unitaire)} l’unité
              </li>
            ))}
          </ul>
        </div>
      )}

      <div
        className="fixed inset-x-0 z-30 border-t border-gray-200 bg-white px-4 py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]"
        style={{ bottom: 'calc(4rem + env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="flex-1">
            <p className="text-xs text-gray-500">
              Total{quantite > 1 ? ` (${quantite} × ${formaterPrix(prixUnitaire)})` : ''}
            </p>
            <p className="text-lg font-bold text-marine">{formaterPrix(prixUnitaire * quantite)}</p>
          </div>
          <Bouton disabled={!disponible} onClick={ajouterAuPanier}>
            {disponible ? 'Ajouter au panier' : 'Indisponible'}
          </Bouton>
        </div>
        {ajoute && (
          <p role="status" className="mx-auto mt-2 max-w-xl text-sm font-medium text-emerald-700">
            Ajouté au panier.{' '}
            <Link to="/panier" className="font-semibold underline">
              Voir le panier
            </Link>
          </p>
        )}
      </div>
    </>
  )
}
