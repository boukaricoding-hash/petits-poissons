import { Link } from 'react-router-dom'
import Chargement from '../../composants/commun/Chargement.jsx'
import { useDonnees } from '../../crochets/useDonnees.js'
import { lireParametresBoutique, listerMediasBoutique } from '../../services/serviceBoutique.js'

async function charger() {
  const [parametres, medias] = await Promise.all([lireParametresBoutique(), listerMediasBoutique()])
  return { parametres: parametres ?? {}, medias }
}

function lignes(texte) {
  return (texte ?? '').split('\n').map((l) => l.trim()).filter(Boolean)
}

function Section({ titre, children }) {
  return (
    <section className="mt-6">
      <h2 className="text-lg font-bold text-[#0b4f6c]">{titre}</h2>
      {children}
    </section>
  )
}

function Paragraphes({ texte }) {
  return lignes(texte).map((ligne, i) => (
    <p key={i} className="mt-2 text-slate-700">
      {ligne}
    </p>
  ))
}

export default function APropos() {
  const { donnees, erreur, chargement } = useDonnees(charger)
  if (chargement) return <Chargement />
  if (erreur || !donnees) {
    return <p className="px-4 py-10 text-center text-red-600">{erreur || 'Page indisponible.'}</p>
  }

  const { parametres: p, medias } = donnees
  const engagements = lignes(p.conditions_paiement)

  return (
    <div className="mx-auto max-w-xl px-4 pb-8 pt-4">
      <div className="flex items-center gap-4">
        <img
          src="/images/presentation.jpg"
          alt="Photo du responsable de la boutique"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
          className="size-24 shrink-0 rounded-full object-cover"
        />
        <div>
          <h1 className="text-xl font-bold text-[#0b4f6c]">À propos</h1>
          <p className="text-sm text-slate-600">{p.nom ?? 'Petits Poissons'}</p>
        </div>
      </div>

      {p.presentation && (
        <Section titre="Qui est derrière cette application ?">
          <Paragraphes texte={p.presentation} />
        </Section>
      )}

      {p.histoire && (
        <Section titre="Pourquoi vous pouvez me faire confiance">
          <Paragraphes texte={p.histoire} />
        </Section>
      )}

      {engagements.length > 0 && (
        <Section titre="Votre argent : mes engagements">
          <ul className="mt-2 space-y-2">
            {engagements.map((ligne, i) => (
              <li key={i} className="flex gap-2 rounded-xl bg-white p-3 text-slate-700 shadow-sm">
                <span aria-hidden="true" className="font-bold text-[#0b4f6c]">✓</span>
                <span>{ligne}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {(p.conditions_livraison || p.zones_livrees || p.horaires) && (
        <Section titre="Livraison">
          <Paragraphes texte={p.conditions_livraison} />
          {p.zones_livrees && <p className="mt-2 text-slate-700">Zones livrées : {p.zones_livrees}</p>}
          {p.horaires && <p className="mt-2 text-slate-700">Horaires : {p.horaires}</p>}
        </Section>
      )}

      {medias.length > 0 && (
        <Section titre="En images">
          <div className="mt-2 grid grid-cols-2 gap-2">
            {medias.map((m) =>
              m.type === 'video' ? (
                <video
                  key={m.id}
                  src={m.url}
                  poster={m.miniature_url ?? undefined}
                  controls
                  playsInline
                  preload="none"
                  className="aspect-square w-full rounded-xl bg-black object-cover"
                />
              ) : (
                <img
                  key={m.id}
                  src={m.url}
                  alt={m.legende ?? ''}
                  loading="lazy"
                  className="aspect-square w-full rounded-xl object-cover"
                />
              ),
            )}
          </div>
        </Section>
      )}

      <div className="mt-8 space-y-3">
        <Link
          to="/messages"
          className="flex min-h-12 items-center justify-center rounded-xl bg-[#0b4f6c] font-semibold text-white"
        >
          Me poser une question dans le chat
        </Link>
        <Link
          to="/faq"
          className="flex min-h-12 items-center justify-center rounded-xl border border-[#0b4f6c] bg-white font-semibold text-[#0b4f6c]"
        >
          Questions fréquentes
        </Link>
      </div>
    </div>
  )
}