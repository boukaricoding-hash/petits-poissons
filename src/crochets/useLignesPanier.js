import { useEffect, useState } from 'react'
import { usePanier } from './usePanier'
import { chargerVariantesPanier } from '../services/serviceCommandes'
import { etatProduit } from '../utilitaires/disponibilite'
import { prixUnitairePourQuantite } from '../utilitaires/prix'

function trouverProbleme(variante, produit, quantite) {
  const etat = etatProduit(produit)
  if (!variante.actif) return 'Ce format n’est plus disponible.'
  if (!etat.commandable) return etat.message
  if (variante.stock <= 0) return 'Ce produit est épuisé.'
  if (variante.stock < variante.quantite_minimale) {
    return `Stock insuffisant : il en reste ${variante.stock}.`
  }
  if (quantite > variante.stock) return `Il ne reste que ${variante.stock} en stock.`
  if (variante.quantite_maximale && quantite > variante.quantite_maximale) {
    return `Maximum ${variante.quantite_maximale} par commande.`
  }
  if (quantite < variante.quantite_minimale) {
    return `Minimum ${variante.quantite_minimale} par commande.`
  }
  return ''
}

// Panier + prix, stock et disponibilite ACTUELS lus dans la base
export function useLignesPanier() {
  const { lignes } = usePanier()
  const cle = lignes
    .map((l) => l.varianteId)
    .sort()
    .join(',')
  const [etat, setEtat] = useState({ cle: null, variantes: [], erreur: '' })

  useEffect(() => {
    if (!cle) return undefined
    let annule = false
    chargerVariantesPanier(cle.split(','))
      .then((variantes) => {
        if (!annule) setEtat({ cle, variantes, erreur: '' })
      })
      .catch((e) => {
        if (!annule) setEtat({ cle, variantes: [], erreur: e.message })
      })
    return () => {
      annule = true
    }
  }, [cle])

  const parId = new Map(etat.variantes.map((v) => [v.id, v]))

  const detaillees = lignes.map((ligne) => {
    const variante = parId.get(ligne.varianteId) ?? null
    const produit = variante?.produits ?? null
    if (!variante || !produit) {
      return {
        ...ligne,
        variante: null,
        produit: null,
        prixUnitaire: 0,
        total: 0,
        probleme: 'Ce produit n’est plus disponible.',
      }
    }
    const prixUnitaire = prixUnitairePourQuantite(variante, ligne.quantite)
    return {
      ...ligne,
      variante,
      produit,
      prixUnitaire,
      total: prixUnitaire * ligne.quantite,
      probleme: trouverProbleme(variante, produit, ligne.quantite),
    }
  })

  return {
    lignes: detaillees,
    sousTotal: detaillees.reduce((total, l) => total + l.total, 0),
    nombreProblemes: detaillees.filter((l) => l.probleme).length,
    chargement: cle !== '' && etat.cle === null,
    erreur: etat.erreur,
  }
}
