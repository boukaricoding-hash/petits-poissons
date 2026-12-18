export default function Etiquette({ etiquette }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold shadow ${etiquette.classes}`}>
      {etiquette.libelle}
    </span>
  )
}