import { useContext } from 'react'
import { ContextePanier } from '../contextes/contextePanier.js'

export function usePanier() {
  const valeur = useContext(ContextePanier)
  if (!valeur) throw new Error('usePanier doit être utilisé dans FournisseurPanier')
  return valeur
}
