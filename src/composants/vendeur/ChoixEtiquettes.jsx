const CHAMP_DATE =
  'min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base outline-none focus:border-[#0b4f6c] focus:ring-2 focus:ring-[#0b4f6c]/30'

// Cocher les etiquettes d'un produit, avec une periode facultative
// (par exemple "Nouveau" pendant 7 jours).
// valeur = { idEtiquette: { debut: '', fin: '' } }
export default function ChoixEtiquettes({ etiquettes, valeur, onChange }) {
  if (etiquettes.length === 0) {
    return (
      <p className="text-sm text-slate-600">
        Aucune étiquette pour le moment. Crée-les dans <em>Gestion → Étiquettes</em>.
      </p>
    )
  }

  function basculer(id) {
    const suivant = { ...valeur }
    if (suivant[id]) delete suivant[id]
    else suivant[id] = { debut: '', fin: '' }
    onChange(suivant)
  }

  function modifierDate(id, cle, texte) {
    onChange({ ...valeur, [id]: { ...valeur[id], [cle]: texte } })
  }

  return (
    <ul className="space-y-2">
      {etiquettes.map((e) => {
        const choisie = Boolean(valeur[e.id])
        return (
          <li key={e.id} className="rounded-xl border border-slate-200 p-3">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                checked={choisie}
                onChange={() => basculer(e.id)}
                className="size-5 accent-[#0b4f6c]"
              />
              <span
                className="inline-block size-3 rounded-full"
                style={{ backgroundColor: e.couleur }}
                aria-hidden="true"
              />
              {e.nom}
            </label>
            {choisie && (
              <div className="mt-2 grid grid-cols-1 gap-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-600">Du (facultatif)</label>
                  <input
                    type="datetime-local"
                    className={CHAMP_DATE}
                    value={valeur[e.id].debut}
                    onChange={(ev) => modifierDate(e.id, 'debut', ev.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-600">Jusqu’au (facultatif)</label>
                  <input
                    type="datetime-local"
                    className={CHAMP_DATE}
                    value={valeur[e.id].fin}
                    onChange={(ev) => modifierDate(e.id, 'fin', ev.target.value)}
                  />
                </div>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}