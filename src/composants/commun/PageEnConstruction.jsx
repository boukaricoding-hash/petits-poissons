export default function PageEnConstruction({ titre, jour }) {
  return (
    <div className="px-4 py-12 text-center">
      <h1 className="text-xl font-bold text-slate-900">{titre}</h1>
      <p className="mt-2 text-slate-600">Cette page sera construite le jour {jour}.</p>
    </div>
  )
}