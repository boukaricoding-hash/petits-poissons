import { useSyncExternalStore } from 'react'

const agent = window.navigator.userAgent

// iPhone, iPad (y compris iPadOS qui se presente comme un Mac)
export const estAppareilApple =
  /iphone|ipad|ipod/i.test(agent) ||
  (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1)

// Navigateur integre a une autre application (Facebook, Instagram, WhatsApp...) : installation impossible
export const estNavigateurIntegre = /FBAN|FBAV|FB_IAB|Instagram|Snapchat|TikTok|MicroMessenger|WhatsApp|Line\//i.test(agent)

// Safari sur iPhone : le seul endroit ou "Sur l'ecran d'accueil" est garanti
export const estSafariApple =
  estAppareilApple && !estNavigateurIntegre && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(agent)

function estInstallee() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

// Etat partage, garde au niveau du module pour ne rater aucun evenement de Chrome
let evenementInstallation = null
let etat = { peutInstaller: false, installee: estInstallee() }
const ecouteurs = new Set()

function changer(suite) {
  etat = { ...etat, ...suite }
  ecouteurs.forEach((rappel) => rappel())
}

window.addEventListener('beforeinstallprompt', (evenement) => {
  evenement.preventDefault()
  evenementInstallation = evenement
  changer({ peutInstaller: true })
})

window.addEventListener('appinstalled', () => {
  evenementInstallation = null
  changer({ peutInstaller: false, installee: true })
})

export async function installer() {
  if (!evenementInstallation) return
  evenementInstallation.prompt()
  await evenementInstallation.userChoice
  evenementInstallation = null
  changer({ peutInstaller: false })
}

function abonner(rappel) {
  ecouteurs.add(rappel)
  return () => {
    ecouteurs.delete(rappel)
  }
}

function lireEtat() {
  return etat
}

export default function useInstallation() {
  const actuel = useSyncExternalStore(abonner, lireEtat, lireEtat)
  return { ...actuel, estApple: estAppareilApple, installer }
}