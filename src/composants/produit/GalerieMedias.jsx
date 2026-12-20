import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import BoutonFavori from './BoutonFavori'

// Inclinaison en profondeur (en degres) : 0 = carte droite, plus grand = haut plus en arriere
const INCLINAISON = 8

// Force de la perspective (en px) : plus petit = effet plus marque
const PERSPECTIVE = 700

function trierMedias(medias) {
  return [...(medias || [])].sort(
    (a, b) => Number(b.principale) - Number(a.principale) || a.ordre - b.ordre
  )
}

// Fleche retour, posee sur l'image en haut a gauche
function BoutonRetour() {
  return (
    <Link
      to="/catalogue"
      aria-label="Retour au catalogue"
      className="absolute left-3 top-3 z-10 flex size-11 items-center justify-center rounded-full bg-white text-nuit shadow"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m15 5-7 7 7 7" />
      </svg>
    </Link>
  )
}

// Photos et videos a balayer au doigt, avec des points de navigation sous l'image.
// Les videos ne demarrent jamais seules (economie de donnees) : lecture au toucher.
// Le coeur des favoris s'affiche sur l'image quand produitId est donne.
// La carte est couchee en arriere (3D) : tout son contenu suit, les points restent droits.
export default function GalerieMedias({ medias, nom, produitId }) {
  const liste = trierMedias(medias)
  const piste = useRef(null)
  const [index, setIndex] = useState(0)
  const inclinaison = {
    transform: `perspective(${PERSPECTIVE}px) rotateX(${INCLINAISON}deg)`,
    transformOrigin: 'center bottom',
  }

  const coeur = produitId ? (
    <div className="absolute right-3 top-3 z-10">
      <BoutonFavori produitId={produitId} />
    </div>
  ) : null

  if (liste.length === 0) {
    return (
      <div className="px-4 pt-4">
        <div
          style={inclinaison}
          className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-[#e6f1fa] to-[#f7fbfe] text-7xl"
        >
          <span aria-hidden="true">🐟</span>
          <BoutonRetour />
          {coeur}
        </div>
      </div>
    )
  }

  function surDefilement() {
    const el = piste.current
    if (el && el.clientWidth) setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }

  function aller(i) {
    const el = piste.current
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }

  return (
    <div className="px-4 pt-4">
      <div style={inclinaison} className="relative overflow-hidden rounded-3xl">
        <div
          ref={piste}
          onScroll={surDefilement}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
        >
          {liste.map((m, i) => (
            <div
              key={m.id}
              className="flex aspect-[4/3] w-full shrink-0 snap-center items-center justify-center bg-gradient-to-br from-[#e6f1fa] to-[#f7fbfe] p-3"
            >
              {m.type === 'video' ? (
                <video
                  src={m.url}
                  poster={m.miniature_url || undefined}
                  controls
                  playsInline
                  preload="none"
                  className="h-full w-full rounded-2xl bg-black object-contain"
                />
              ) : (
                <img
                  src={m.url}
                  alt={m.texte_alternatif || nom}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  className="h-full w-full object-contain mix-blend-multiply"
                />
              )}
            </div>
          ))}
        </div>
        <BoutonRetour />
        {coeur}
      </div>

      {liste.length > 1 && (
        <div className="mt-3 flex justify-center gap-1.5">
          {liste.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => aller(i)}
              aria-label={`Voir le média ${i + 1}`}
              aria-current={i === index}
              className="flex size-5 items-center justify-center"
            >
              <span
                className={`h-2 rounded-full transition-all ${
                  i === index ? 'w-5 bg-nuit' : 'w-2 bg-nuit/20'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}