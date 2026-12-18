export default function Etiquette({ etiquette }) {
  const personnalisee = Boolean(etiquette.couleur)
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-semibold shadow ${
        personnalisee ? 'text-white' : etiquette.classes
      }`}
      style={personnalisee ? { backgroundColor: etiquette.couleur } : undefined}
    >
      {etiquette.libelle}
    </span>
  )
}