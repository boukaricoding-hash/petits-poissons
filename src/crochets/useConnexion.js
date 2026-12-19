import { useSyncExternalStore } from 'react'

// Suit l'etat du reseau du telephone : true = en ligne, false = hors connexion
function abonner(rappel) {
  window.addEventListener('online', rappel)
  window.addEventListener('offline', rappel)
  return () => {
    window.removeEventListener('online', rappel)
    window.removeEventListener('offline', rappel)
  }
}

function lireEtat() {
  return navigator.onLine
}

function lireEtatServeur() {
  return true
}

export default function useConnexion() {
  return useSyncExternalStore(abonner, lireEtat, lireEtatServeur)
}