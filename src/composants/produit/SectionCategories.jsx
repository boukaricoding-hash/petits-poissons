import { Link } from 'react-router-dom'

// Taille d'une carte de categorie (en px) : change ces chiffres pour les agrandir ou les reduire
const LARGEUR = 76
const HAUTEUR = 104
const TAILLE_IMAGE = 66

// Couleur de fond de toutes les cartes : bleu tres clair (mets '#ffffff' pour du blanc)
const COULEUR = '#e6f1fa'

// Forme des cartes (bord du bas legerement dechire), dessinee dans un cadre de 100 x 84
const FORME =
  'M6 4 L30 1 L58 4 L84 1 L98 5 L99 40 L97 66 L99 80 L82 76 L68 83 L52 77 L36 83 L20 77 L6 82 L1 78 L2 40 Z'

// Icone de secours quand la categorie n'a pas d'image
function IconePoisson() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-nuit/40"
    >
      <path d="M3 12c3-5 8-6 12-4l3 4-3 4c-4 2-9 1-12-4Z" />
      <path d="m18 12 3-3v6l-3-3Z" />
      <circle cx="8.5" cy="11" r="0.6" fill="currentColor" />
    </svg>
  )
}

// Une carte : fond uniforme, image dedans (fond blanc fondu), nom en bas
// Important : la boite de l'image n'a ni transform ni z-index, sinon le fondu du blanc ne marche plus
function CarteCategorie({ categorie }) {
  return (
    <Link
      to={`/catalogue?cat=${categorie.id}`}
      style={{ width: LARGEUR, height: HAUTEUR }}
      className="relative isolate block shrink-0 transition-transform active:scale-95"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 84"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full drop-shadow-[0_3px_6px_rgba(15,37,87,0.07)]"
      >
        <path d={FORME} fill={COULEUR} stroke={COULEUR} strokeWidth="4" strokeLinejoin="round" />
      </svg>

      <div
        style={{ width: TAILLE_IMAGE, height: TAILLE_IMAGE }}
        className="absolute inset-x-0 top-1 mx-auto flex items-center justify-center"
      >
        {categorie.image_url ? (
          <img
            src={categorie.image_url}
            alt=""
            loading="lazy"
            className="h-full w-full object-contain mix-blend-multiply"
          />
        ) : (
          <IconePoisson />
        )}
      </div>

      <span className="absolute inset-x-0.5 bottom-1.5 z-10 flex h-6 items-center justify-center text-center">
        <span className="line-clamp-2 text-[11px] font-semibold leading-[1.1] text-nuit">
          {categorie.nom}
        </span>
      </span>
    </Link>
  )
}

// Petite carte "Proposer une categorie" : pas encore branchee, elle ne fait rien pour l'instant
function CarteProposition() {
  return (
    <button
      type="button"
      aria-label="Proposer une catégorie"
      className="flex h-14 w-[68px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl bg-nuit/5 px-1 text-nuit transition-transform active:scale-95"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
      <span className="text-center text-[9px] font-semibold leading-[1.1]">
        Proposer une catégorie
      </span>
    </button>
  )
}

// Rangee de categories : titre avec barre orange, "Voir tout", puis les cartes
export default function SectionCategories({ categories }) {
  if (categories.length === 0) return null

  return (
    <section className="mt-1">
      <div className="mb-2 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span className="h-5 w-1 rounded-full bg-corail" aria-hidden="true" />
          <h2 className="text-lg font-bold text-nuit">Catégories</h2>
        </div>
        <Link to="/catalogue" className="text-sm font-semibold text-corail">
          Voir tout →
        </Link>
      </div>

      {/* Centree tant que tout tient a l'ecran, puis defile quand il y a trop de cartes */}
      <div className="overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <div className="mx-auto flex w-max items-center gap-3">
          {categories.map((c) => (
            <CarteCategorie key={c.id} categorie={c} />
          ))}
          <CarteProposition />
        </div>
      </div>
    </section>
  )
}