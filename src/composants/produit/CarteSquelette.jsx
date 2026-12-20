// Carte de chargement : meme forme que CarteProduit (verre transparent, compacte)
export default function CarteSquelette() {
  return (
    <div className="animate-pulse rounded-3xl bg-white/30 p-2 backdrop-blur-md" aria-hidden="true">
      <div className="mb-1.5 ml-1.5 mt-1 h-4 w-1/2 rounded-full bg-white/60" />
      <div className="aspect-[5/4] rounded-2xl bg-white/50" />
      <div className="mt-1.5 h-10 rounded-full bg-white/60" />
    </div>
  )
}