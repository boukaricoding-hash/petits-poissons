import { useContext } from 'react'
import { ContexteAuth } from '../contextes/contexteAuth.js'

export function useAuthentification() {
  const valeur = useContext(ContexteAuth)
  if (!valeur) {
    throw new Error('useAuthentification doit être utilisé dans FournisseurAuthentification')
  }
  return valeur
}