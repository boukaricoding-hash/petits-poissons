import { useRef, useState } from 'react'

function trierMedias(medias) {
  return [...(medias || [])].sort(
    (a, b) => Number(b.principale) - Number(a.principale) || a.ordre - b.ordre
  )
}

// Photos et videos a balayer au doigt, avec miniatures cliquables.
// Les videos ne demarrent jamais seules (economie de donnees) : lecture au toucher.
export default function GalerieMedias({ medias, nom }) {
  const liste = trierMedias(medias)
  const piste = useRef(null)
  const [index, setIndex] = useState(0)

  if (liste.length === 0) {
    return (
      <div
        className="flex aspect-square items-center justify-center bg-gray-100 text-7xl"
        aria-hidden="true"
      >
        🐟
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
    <div>
      <div
        ref={piste}
        onScroll={surDefilement}
        className="flex snap-x snap-mandatory overflow-x-auto bg-gray-100 [scrollbar-width:none]"
      >
        {liste.map((m, i) => (
          <div key={m.id} className="aspect-square w-full shrink-0 snap-center">
            {m.type === 'video' ? (
              <video
                src={m.url}
                poster={m.miniature_url || undefined}
                controls
                playsInline
                preload="none"
                className="h-full w-full bg-black object-contain"
              />
            ) : (
              <img
                src={m.url}
                alt={m.texte_alternatif || nom}
                loading={i === 0 ? 'eager' : 'lazy'}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        ))}
      </div>

      {liste.length > 1 && (
        <div className="flex gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none]">
          {liste.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => aller(i)}
              aria-label={`Voir le média ${i + 1}`}
              className={`relative size-16 shrink-0 overflow-hidden rounded-lg border-2 bg-gray-800 ${
                i === index ? 'border-marine' : 'border-transparent'
              }`}
            >
              {(m.type === 'image' || m.miniature_url) && (
                <img
                  src={m.miniature_url || m.url}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              )}
              {m.type === 'video' && (
                <span className="absolute inset-0 flex items-center justify-center text-white">▶</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
