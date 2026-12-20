import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthentification } from '../../crochets/useAuthentification.js'
import { usePanier } from '../../crochets/usePanier.js'
import { IconePanier, IconeReglages } from '../commun/Icones.jsx'
import BoutonCloche from './BoutonCloche.jsx'

// Logo : ton fichier dans public/images/logo.png
// (si le fichier manque, un rond bleu et orange s'affiche a la place)
function Logo() {
  const [absent, setAbsent] = useState(false)
  if (absent) {
    return (
      <span
        aria-hidden="true"
        className="size-12 shrink-0 rounded-full border-[5px] border-nuit border-r-corail"
      />
    )
  }
  return (
    <img
      src="/images/logo.png"
      alt=""
      onError={() => setAbsent(true)}
      className="size-12 shrink-0 object-contain"
    />
  )
}

const BOUTON_ROND =
  'relative flex size-11 shrink-0 items-center justify-center rounded-full bg-bouton-gris text-nuit'

// Barre du haut : logo + nom + slogan a gauche, panier et cloche a droite
export default function BarreHaute() {
  const { chargement, estConnecte, estVendeur } = useAuthentification()
  const { nombreArticles } = usePanier()

  return (
    <header
      className="sticky top-0 z-30 bg-fond-page/85 backdrop-blur-md"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <Logo />
          <span className="min-w-0">
            <span className="block truncate text-xl font-extrabold leading-tight text-nuit">
              Petits Poissons
            </span>
            <span className="block truncate text-xs text-gris-bleu">
              Fraîcheur · Qualité · Proximité
            </span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          {!chargement && estVendeur && (
            <Link to="/vendeur" aria-label="Espace vendeur" className={BOUTON_ROND}>
              <IconeReglages />
            </Link>
          )}

          <Link
            to="/panier"
            aria-label={nombreArticles > 0 ? `Panier : ${nombreArticles} articles` : 'Panier'}
            className={BOUTON_ROND}
          >
            <IconePanier />
            {nombreArticles > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-corail px-1 text-[11px] font-bold text-white">
                {nombreArticles > 9 ? '9+' : nombreArticles}
              </span>
            )}
          </Link>

          {!chargement && estConnecte && <BoutonCloche vers="/notifications" clair />}
          {!chargement && !estConnecte && (
            <Link
              to="/connexion"
              className="flex h-11 items-center rounded-full bg-nuit px-4 text-sm font-semibold text-white"
            >
              Connexion
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}