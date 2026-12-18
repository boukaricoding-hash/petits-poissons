import { useEffect, useState } from 'react'

function lireVue() {
  const vue = window.visualViewport
  return {
    hauteur: vue ? vue.height : window.innerHeight,
    decalage: vue ? vue.offsetTop : 0,
  }
}

// Hauteur reellement visible : elle diminue quand le clavier s'ouvre (surtout sur iPhone),
// ce qui garde la zone de saisie du chat au-dessus du clavier.
export function useHauteurVisible() {
  const [etat, setEtat] = useState(lireVue)

  useEffect(() => {
    const vue = window.visualViewport
    const mettreAJour = () => setEtat(lireVue())
    window.addEventListener('resize', mettreAJour)
    if (vue) {
      vue.addEventListener('resize', mettreAJour)
      vue.addEventListener('scroll', mettreAJour)
    }
    return () => {
      window.removeEventListener('resize', mettreAJour)
      if (vue) {
        vue.removeEventListener('resize', mettreAJour)
        vue.removeEventListener('scroll', mettreAJour)
      }
    }
  }, [])

  return etat
}