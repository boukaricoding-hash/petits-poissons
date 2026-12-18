export default function CarteSquelette() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl bg-white shadow" aria-hidden="true">
      <div className="aspect-square bg-gray-200" />
      <div className="space-y-2 p-3">
        <div className="h-4 w-3/4 rounded bg-gray-200" />
        <div className="h-3 w-full rounded bg-gray-200" />
        <div className="h-4 w-1/2 rounded bg-gray-200" />
      </div>
    </div>
  )
}