import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

// Hauteur de la carte de banniere (en px) : change ce chiffre pour l'allonger ou la reduire
const HAUTEUR = 170

// Place libre (en px) au-dessus de la carte : l'image peut depasser jusque-la
const DEBORD = 40

// 5 formes differentes, utilisees l'une apres l'autre (la 6e banniere reprend la 1re).
// "chemin" = le contour de la carte (dessine dans un cadre de 400 x 150, etire a la taille reelle)
const FORMES = [
  {
    nom: 'vague en bas',
    chemin:
      'M0 24 Q0 0 24 0 H376 Q400 0 400 24 V108 C330 128 285 150 205 134 C125 118 65 142 0 120 Z',
    debut: '#dbe7ff',
    fin: '#f1f6ff',
  },
  {
    nom: 'diagonale',
    chemin: 'M24 0 H376 Q400 0 400 24 V150 L0 108 V24 Q0 0 24 0 Z',
    debut: '#ffe2d4',
    fin: '#fff3ec',
  },
  {
    nom: 'asymétrique',
    chemin: 'M70 0 H340 Q400 0 400 60 V116 Q400 150 366 150 H0 V70 Q0 0 70 0 Z',
    debut: '#d6f1ea',
    fin: '#eef9f6',
  },
  {
    nom: 'vague en haut',
    chemin: 'M0 34 C70 4 130 30 210 16 C290 2 350 20 400 6 V126 Q400 150 376 150 H24 Q0 150 0 126 Z',
    debut: '#f1e6d2',
    fin: '#f9f3e8',
  },
  {
    nom: 'coin coupé',
    chemin:
      'M0 24 Q0 0 24 0 H292 Q322 0 342 26 L400 86 V126 Q400 150 376 150 H24 Q0 150 0 126 Z',
    debut: '#e4e0fb',
    fin: '#f3f1fe',
  },
]

// On n'accepte que les liens internes (/...) ou https:// : jamais "javascript:..."
function lienSur(lien) {
  if (!lien) return null
  if (lien.startsWith('/') && !lien.startsWith('//')) return { interne: true, vers: lien }
  if (lien.startsWith('https://')) return { interne: false, vers: lien }
  return null
}

function Diapositive({ banniere, numero }) {
  const lien = lienSur(banniere.lien)
  const forme = FORMES[numero % FORMES.length]
  const idDegrade = `degrade-banniere-${numero}`

  const contenu = (
    // 1re div : transparente, avec la place en haut. L'image est posee ici,
    // donc elle peut occuper la marge ET la carte, sans etre coupee
    <div className="relative px-1 pb-1" style={{ paddingTop: DEBORD }}>
      {/* 2e div : la carte, avec sa forme et le texte (moitie gauche) */}
      <div className="relative" style={{ height: HAUTEUR }}>
        <svg
          aria-hidden="true"
          viewBox="0 0 400 150"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full drop-shadow-[0_6px_10px_rgba(15,37,87,0.08)]"
        >
          <defs>
            <linearGradient id={idDegrade} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={forme.debut} />
              <stop offset="1" stopColor={forme.fin} />
            </linearGradient>
          </defs>
          <path d={forme.chemin} fill={`url(#${idDegrade})`} />
        </svg>

        <div
          className={`relative z-10 flex h-full flex-col justify-center gap-1 pl-4 ${
            banniere.image_url ? 'w-1/2 pr-1' : 'w-full pr-4'
          }`}
        >
          <p className="text-[17px] font-extrabold leading-tight text-nuit">
            {banniere.titre}
          </p>
          {banniere.sous_titre && (
            <p className="text-xs leading-snug text-[#3d4f73]">
              {banniere.sous_titre}
            </p>
          )}
          {lien && (
            <span className="mt-1 inline-flex h-8 w-fit items-center rounded-full bg-[#d93a17] px-3 text-xs font-bold text-white">
              Découvrir →
            </span>
          )}
        </div>
      </div>

      {/* Image : moitie droite, de la marge du haut jusqu'en bas de la carte, affichee en entier.
          mix-blend-multiply : un fond blanc de l'image prend la couleur de la carte */}
      {banniere.image_url && (
        <img
          src={banniere.image_url}
          alt=""
          loading="lazy"
          className="absolute bottom-1 left-1/2 right-1 top-0 z-20 h-[calc(100%-4px)] w-[calc(50%-4px)] object-contain object-center mix-blend-multiply"
        />
      )}
    </div>
  )

  if (!lien) return contenu
  if (lien.interne) {
    return (
      <Link to={lien.vers} className="block">
        {contenu}
      </Link>
    )
  }
  return (
    <a href={lien.vers} target="_blank" rel="noopener noreferrer" className="block">
      {contenu}
    </a>
  )
}

export default function CarrouselBannieres({ bannieres }) {
  const piste = useRef(null)
  const [index, setIndex] = useState(0)
  const total = bannieres.length

  // Defilement automatique toutes les 5 secondes
  useEffect(() => {
    if (total < 2) return undefined
    const minuteur = setInterval(() => {
      const el = piste.current
      if (!el) return
      const suivant = (Math.round(el.scrollLeft / el.clientWidth) + 1) % total
      el.scrollTo({ left: suivant * el.clientWidth, behavior: 'smooth' })
    }, 5000)
    return () => clearInterval(minuteur)
  }, [total])

  if (total === 0) return null

  function surDefilement() {
    const el = piste.current
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }

  return (
    <div className="mt-2 px-3">
      <div
        ref={piste}
        onScroll={surDefilement}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
      >
        {bannieres.map((b, i) => (
          <div key={b.id} className="w-full shrink-0 snap-center">
            <Diapositive banniere={b} numero={i} />
          </div>
        ))}
      </div>
      {total > 1 && (
        <div className="mt-1 flex justify-center gap-1.5" aria-hidden="true">
          {bannieres.map((b, i) => (
            <span
              key={b.id}
              className={`size-2 rounded-full ${i === index ? 'bg-nuit' : 'bg-nuit/20'}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}