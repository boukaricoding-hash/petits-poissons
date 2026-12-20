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

// Sous la photo : prix centre, puis sur une ligne la quantite (- 6 +) et le bouton
// "Ajouter". Le contenu passe en "children" (nom, descriptions) vient ensuite,
// puis le choix du format et les prix degressifs. Aucune barre fixe.
export default function BlocAchat({ produit, children }) {
  const { ajouter } = usePanier()
  const variantes = variantesActives(produit)
  const etat = etatProduit(produit)
  const depart = variantes.find((v) => v.stock >= v.quantite_minimale) ?? variantes[0] ?? null
  const [varianteId, setVarianteId] = useState(depart?.id ?? null)
  const [quantite, setQuantite] = useState(depart?.quantite_minimale ?? 1)
  const [ajoute, setAjoute] = useState(false)

  if (variantes.length === 0) {
    return (
      <>
        {children}
        <p className="mt-5 rounded-2xl bg-white p-3 text-sm text-gray-600">
          Les prix de ce produit ne sont pas encore disponibles.
        </p>
      </>
    )
  }

  const variante = variantes.find((v) => v.id === varianteId) ?? variantes[0]
  const minimum = variante.quantite_minimale
  const maximum = quantiteMaximale(variante)
  const disponible = etat.commandable && variante.stock >= minimum
  const prixUnitaire = prixUnitairePourQuantite(variante, quantite)
  const paliers = paliersTries(variante)
  const stock = texteStock(variante)

  const limites = [
    minimum > 1 ? `Minimum ${minimum}` : '',
    variante.quantite_maximale ? `Maximum ${variante.quantite_maximale}` : '',
  ].filter(Boolean)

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
      {/* Prix au centre */}
      <div className="mt-4 text-center">
        <p className="text-3xl font-extrabold text-accent">
          {formaterPrix(prixUnitaire)}
          {variante.nom && (
            <span className="ml-1.5 text-xs font-bold uppercase text-texte-doux">
              {variante.nom}
            </span>
          )}
        </p>
        {variante.ancien_prix && (
          <p className="text-sm text-gray-400 line-through">{formaterPrix(variante.ancien_prix)}</p>
        )}
      </div>

      {/* Une seule ligne : quantite a gauche, bouton a droite */}
      <div className="mt-3 flex items-center gap-3">
        <div className="flex shrink-0 items-center rounded-full bg-bouton-gris px-1">
          <button
            type="button"
            onClick={() => changer(-1)}
            disabled={quantite <= minimum}
            aria-label="Diminuer la quantité"
            className="flex size-11 items-center justify-center text-2xl text-nuit disabled:opacity-30"
          >
            −
          </button>
          <span className="w-7 text-center text-base font-bold text-nuit" aria-live="polite">
            {quantite}
          </span>
          <button
            type="button"
            onClick={() => changer(1)}
            disabled={quantite >= maximum}
            aria-label="Augmenter la quantité"
            className="flex size-11 items-center justify-center text-2xl text-nuit disabled:opacity-30"
          >
            +
          </button>
        </div>
        <Bouton disabled={!disponible} onClick={ajouterAuPanier} className="flex-1">
          {disponible ? `Ajouter · ${formaterPrix(prixUnitaire * quantite)}` : 'Indisponible'}
        </Bouton>
      </div>

      {limites.length > 0 && (
        <p className="mt-2 text-center text-xs text-gray-500">{limites.join(' · ')}</p>
      )}
      {ajoute && (
        <p role="status" className="mt-2 text-center text-sm font-medium text-emerald-700">
          Ajouté au panier.{' '}
          <Link to="/panier" className="font-semibold underline">
            Voir le panier
          </Link>
        </p>
      )}

      {children}

      {!etat.commandable && (
        <p className="mt-5 rounded-2xl bg-amber-100 p-3 text-sm font-medium text-amber-800">
          {etat.message}
        </p>
      )}

      <h2 className="mt-5 text-sm font-bold text-nuit">Choisissez votre format</h2>
      <div className="mt-2 flex flex-wrap gap-2">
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
              className={`rounded-2xl border px-3.5 py-2 text-left transition-colors ${
                choisie
                  ? 'border-nuit bg-nuit text-white'
                  : 'border-nuit/15 bg-white text-nuit'
              } ${epuisee ? 'opacity-50' : ''}`}
            >
              <span className="block text-sm font-bold">{v.nom}</span>
              <span className={`block text-xs ${choisie ? 'text-white/80' : 'text-gray-600'}`}>
                {formaterPrix(v.prix_vente)}
                {v.ancien_prix && (
                  <span className="ml-1 line-through opacity-70">{formaterPrix(v.ancien_prix)}</span>
                )}
              </span>
              {epuisee && (
                <span className={`block text-xs font-semibold ${choisie ? 'text-white' : 'text-red-600'}`}>
                  Épuisé
                </span>
              )}
            </button>
          )
        })}
      </div>

      <p className={`mt-3 text-sm font-medium ${stock.classes}`}>{stock.texte}</p>

      {paliers.length > 0 && (
        <div className="mt-5 rounded-2xl bg-white p-3.5">
          <p className="text-sm font-bold text-nuit">Prix dégressifs</p>
          <ul className="mt-1.5 space-y-1 text-sm text-gray-700">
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
    </>
  )
}