import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

// On n'accepte que les liens internes (/...) ou https:// : jamais "javascript:..."
function lienSur(lien) {
  if (!lien) return null
  if (lien.startsWith('/') && !lien.startsWith('//')) return { interne: true, vers: lien }
  if (lien.startsWith('https://')) return { interne: false, vers: lien }
  return null
}

function Diapositive({ banniere }) {
  const lien = lienSur(banniere.lien)
  const contenu = (
    <div
      className="relative flex h-40 flex-col justify-end overflow-hidden rounded-2xl bg-marine bg-cover bg-center p-4 text-white"
      style={banniere.image_url ? { backgroundImage: `url("${banniere.image_url}")` } : undefined}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/10" aria-hidden="true" />
      <div className="relative">
        <p className="text-xl font-bold">{banniere.titre}</p>
        {banniere.sous_titre && <p className="text-sm text-white/90">{banniere.sous_titre}</p>}
      </div>
    </div>
  )

  if (!lien) return contenu
  if (lien.interne) return <Link to={lien.vers}>{contenu}</Link>
  return (
    <a href={lien.vers} target="_blank" rel="noopener noreferrer">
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
    <div className="mt-4 px-4">
      <div
        ref={piste}
        onScroll={surDefilement}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
      >
        {bannieres.map((b) => (
          <div key={b.id} className="w-full shrink-0 snap-center">
            <Diapositive banniere={b} />
          </div>
        ))}
      </div>
      {total > 1 && (
        <div className="mt-2 flex justify-center gap-1.5" aria-hidden="true">
          {bannieres.map((b, i) => (
            <span
              key={b.id}
              className={`size-2 rounded-full ${i === index ? 'bg-marine' : 'bg-gray-300'}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}