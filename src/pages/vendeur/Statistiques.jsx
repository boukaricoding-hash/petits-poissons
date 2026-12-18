import { useCallback, useState } from 'react'
import CarteStatistique from '../../composants/commun/CarteStatistique.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import { useDonnees } from '../../crochets/useDonnees.js'
import { chargerStatistiquesVendeur } from '../../services/serviceStatistiques.js'
import { formaterPrix } from '../../utilitaires/formaterPrix.js'

const PERIODES = [
  { jours: 7, libelle: '7 jours' },
  { jours: 30, libelle: '30 jours' },
]

function libelleJour(jour) {
  return new Date(jour + 'T00:00:00').toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export default function Statistiques() {
  const [jours, setJours] = useState(7)
  const chargeur = useCallback(() => chargerStatistiquesVendeur(jours), [jours])
  const { donnees, erreur, chargement } = useDonnees(chargeur)

  const liste = donnees?.jours ?? []
  const total = liste.reduce(
    (t, j) => ({
      commandes: t.commandes + Number(j.commandes),
      ventes: t.ventes + Number(j.ventes),
      marge: t.marge + Number(j.marge),
      depenses: t.depenses + Number(j.depenses),
      benefice: t.benefice + Number(j.benefice),
    }),
    { commandes: 0, ventes: 0, marge: 0, depenses: 0, benefice: 0 },
  )

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 pb-6 pt-4">
      <h1 className="text-xl font-bold text-[#0b4f6c]">Statistiques</h1>

      <div className="grid grid-cols-2 gap-2">
        {PERIODES.map((p) => (
          <button
            key={p.jours}
            type="button"
            onClick={() => setJours(p.jours)}
            aria-pressed={jours === p.jours}
            className={`min-h-12 rounded-xl border font-semibold ${
              jours === p.jours
                ? 'border-[#0b4f6c] bg-[#0b4f6c] text-white'
                : 'border-[#0b4f6c] bg-white text-[#0b4f6c]'
            }`}
          >
            {p.libelle}
          </button>
        ))}
      </div>

      {erreur && <MessageErreur>{erreur}</MessageErreur>}
      {chargement && <Chargement message="Chargement des statistiques…" />}

      {donnees && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <CarteStatistique
              libelle="Produits vendus"
              valeur={formaterPrix(total.ventes)}
              aide={`${total.commandes} commande(s)`}
            />
            <CarteStatistique
              libelle="Marge sur les produits"
              valeur={formaterPrix(total.marge)}
              aide="Après coût d’achat et remises"
            />
            <CarteStatistique
              libelle="Dépenses"
              valeur={formaterPrix(total.depenses)}
              aide="Transport, glace, sacs…"
            />
            <CarteStatistique
              libelle="Bénéfice réel"
              valeur={formaterPrix(total.benefice)}
              aide="Marge − dépenses"
              accent
            />
          </div>

          <p className="text-xs text-slate-500">
            Achats au marché sur la période : {formaterPrix(donnees.achats)}. Ils ne sont pas
            retirés une seconde fois : le coût d’achat des produits vendus est déjà dans la marge.
            Les commandes annulées ne sont pas comptées.
          </p>

          <section className="rounded-xl bg-white p-4">
            <h2 className="font-bold text-[#0b4f6c]">Jour par jour</h2>
            <ul className="mt-2 divide-y divide-slate-100">
              {liste.map((j) => (
                <li key={j.jour} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-slate-700">
                    {libelleJour(j.jour)} · {j.commandes} cmd
                  </span>
                  <span className={`font-bold ${Number(j.benefice) < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                    {formaterPrix(j.benefice)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl bg-white p-4">
            <h2 className="font-bold text-[#0b4f6c]">Produits les plus vendus</h2>
            {donnees.produits.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600">Aucune vente sur cette période.</p>
            ) : (
              <ul className="mt-2 divide-y divide-slate-100">
                {donnees.produits.map((p) => (
                  <li key={p.nom} className="py-2 text-sm">
                    <p className="font-semibold text-slate-900">{p.nom}</p>
                    <p className="text-slate-600">
                      {p.quantite} vendu(s) · {formaterPrix(p.ventes)} · marge {formaterPrix(p.marge)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl bg-white p-4">
            <h2 className="font-bold text-[#0b4f6c]">Clients fidèles</h2>
            {donnees.clients.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600">Aucun client sur cette période.</p>
            ) : (
              <ul className="mt-2 divide-y divide-slate-100">
                {donnees.clients.map((c) => (
                  <li key={`${c.nom}-${c.telephone}`} className="py-2 text-sm">
                    <p className="font-semibold text-slate-900">{c.nom}</p>
                    <p className="text-slate-600">
                      {c.commandes} commande(s) · {formaterPrix(c.total)}
                      {c.telephone ? ` · ${c.telephone}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}