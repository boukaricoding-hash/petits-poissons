import { useEffect, useRef, useState } from 'react'

// Contenu replie sur une hauteur fixe (en px, 72 = environ 3 lignes de texte).
// Le lien "Voir plus" n'apparait que si le contenu depasse vraiment.
export default function TexteRepliable({ children, hauteur = 72, className = '' }) {
  const contenu = useRef(null)
  const [deplie, setDeplie] = useState(false)
  const [depasse, setDepasse] = useState(false)

  // Mesure le contenu au debut, puis a chaque changement de taille
  useEffect(() => {
    const el = contenu.current
    if (!el) return undefined
    const mesurer = () => setDepasse(el.scrollHeight > hauteur + 1)
    const observateur = new ResizeObserver(mesurer)
    observateur.observe(el)
    return () => observateur.disconnect()
  }, [hauteur])

  return (
    <div className={className}>
      <div
        ref={contenu}
        style={{ maxHeight: deplie ? undefined : hauteur }}
        className="overflow-hidden"
      >
        {children}
      </div>
      {depasse && (
        <button
          type="button"
          onClick={() => setDeplie(!deplie)}
          aria-expanded={deplie}
          className="mt-1 min-h-9 text-sm font-semibold text-nuit underline underline-offset-2"
        >
          {deplie ? 'Voir moins' : 'Voir plus'}
        </button>
      )}
    </div>
  )
}