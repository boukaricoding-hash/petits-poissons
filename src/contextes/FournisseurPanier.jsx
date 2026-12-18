import { useEffect, useState } from 'react'
import { ContextePanier } from './contextePanier.js'

const CLE_STOCKAGE = 'petits-poissons-panier'

// Le panier est garde dans le telephone : il marche sans compte
function lirePanier() {
  try {
    const brut = window.localStorage.getItem(CLE_STOCKAGE)
    const liste = brut ? JSON.parse(brut) : []
    if (!Array.isArray(liste)) return []
    return liste.filter(
      (l) => l && typeof l.varianteId === 'string' && Number.isInteger(l.quantite) && l.quantite > 0
    )
  } catch {
    return []
  }
}

export default function FournisseurPanier({ children }) {
  const [lignes, setLignes] = useState(lirePanier)

  useEffect(() => {
    try {
      window.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(lignes))
    } catch {
      // stockage indisponible (navigation privee) : le panier reste en memoire
    }
  }, [lignes])

  function ajouter(varianteId, quantite) {
    setLignes((actuelles) => {
      const existante = actuelles.find((l) => l.varianteId === varianteId)
      if (existante) {
        return actuelles.map((l) =>
          l.varianteId === varianteId ? { ...l, quantite: l.quantite + quantite } : l
        )
      }
      return [...actuelles, { varianteId, quantite }]
    })
  }

  function retirer(varianteId) {
    setLignes((actuelles) => actuelles.filter((l) => l.varianteId !== varianteId))
  }

  function definirQuantite(varianteId, quantite) {
    if (!Number.isInteger(quantite) || quantite < 1) return
    setLignes((actuelles) =>
      actuelles.map((l) => (l.varianteId === varianteId ? { ...l, quantite } : l))
    )
  }

  function vider() {
    setLignes([])
  }

  const nombreArticles = lignes.reduce((total, l) => total + l.quantite, 0)

  return (
    <ContextePanier.Provider value={{ lignes, nombreArticles, ajouter, retirer, definirQuantite, vider }}>
      {children}
    </ContextePanier.Provider>
  )
}
