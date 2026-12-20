// Icones fines et douces pour la barre du bas.
// plein = true : version pleine (onglet actif). Sinon : simple trait fin.
function Icone({ plein = false, children }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill={plein ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const NavMaison = ({ plein }) => (
  <Icone plein={plein}>
    <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z" />
  </Icone>
)

export const NavGrille = ({ plein }) => (
  <Icone plein={plein}>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.8" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" />
  </Icone>
)

export const NavCoeur = ({ plein }) => (
  <Icone plein={plein}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  </Icone>
)

export const NavUtilisateur = ({ plein }) => (
  <Icone plein={plein}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5 20.5c.5-3.6 3.3-5.5 7-5.5s6.5 1.9 7 5.5z" />
  </Icone>
)

export const NavMessage = ({ plein }) => (
  <Icone plein={plein}>
    <path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17h-8l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5z" />
  </Icone>
)