import Bouton from '../commun/Bouton.jsx'
import Champ from '../commun/Champ.jsx'
import { CaseACocher } from '../commun/ChampsFormulaire.jsx'
import { palierVide, varianteVide } from '../../utilitaires/formulaireProduit.js'

// Les formats d'un produit (tas, sachet, kg...) : prix, prix d'achat, stock, paliers
export default function EditeurVariantes({ variantes, onChange }) {
  function modifier(index, patch) {
    onChange(variantes.map((v, i) => (i === index ? { ...v, ...patch } : v)))
  }

  function retirer(index) {
    const v = variantes[index]
    if (
      v.id &&
      !window.confirm(
        'Retirer ce format ? S’il a déjà été vendu, il sera seulement désactivé ; sinon il sera supprimé.'
      )
    ) {
      return
    }
    onChange(variantes.filter((_, i) => i !== index))
  }

  function modifierPalier(index, k, patch) {
    modifier(index, {
      paliers: variantes[index].paliers.map((p, m) => (m === k ? { ...p, ...patch } : p)),
    })
  }

  return (
    <div className="space-y-4">
      {variantes.map((v, i) => (
        <div key={v.cle} className="rounded-xl border border-slate-200 p-3">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-[#0b4f6c]">Format {i + 1}</p>
            <button
              type="button"
              onClick={() => retirer(i)}
              className="min-h-11 px-2 text-sm font-medium text-red-600"
            >
              Retirer
            </button>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-3">
            <Champ
              className="col-span-2"
              label="Nom du format"
              placeholder="Tas, sachet, kg, petit, grand…"
              value={v.nom}
              onChange={(e) => modifier(i, { nom: e.target.value })}
            />
            <Champ
              label="Prix de vente (FCFA)"
              type="number"
              inputMode="numeric"
              value={v.prix_vente}
              onChange={(e) => modifier(i, { prix_vente: e.target.value })}
            />
            <Champ
              label="Ancien prix barré"
              type="number"
              inputMode="numeric"
              placeholder="Facultatif"
              value={v.ancien_prix}
              onChange={(e) => modifier(i, { ancien_prix: e.target.value })}
            />
            <Champ
              label="Prix d’achat (privé)"
              type="number"
              inputMode="numeric"
              placeholder="Pour ton bénéfice"
              value={v.prix_achat}
              onChange={(e) => modifier(i, { prix_achat: e.target.value })}
            />
            <Champ
              label="Poids (grammes)"
              type="number"
              inputMode="numeric"
              placeholder="Facultatif"
              value={v.poids_grammes}
              onChange={(e) => modifier(i, { poids_grammes: e.target.value })}
            />
            <Champ
              label="Quantité minimale"
              type="number"
              inputMode="numeric"
              value={v.quantite_minimale}
              onChange={(e) => modifier(i, { quantite_minimale: e.target.value })}
            />
            <Champ
              label="Quantité maximale"
              type="number"
              inputMode="numeric"
              placeholder="Facultatif"
              value={v.quantite_maximale}
              onChange={(e) => modifier(i, { quantite_maximale: e.target.value })}
            />
          </div>

          <div className="mt-3">
            {v.id ? (
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                Stock actuel : <strong>{v.stock}</strong>. Pour le changer, utilise{' '}
                <em>Gestion → Stock</em> (entrée, perte, correction).
              </p>
            ) : (
              <Champ
                label="Stock de départ"
                type="number"
                inputMode="numeric"
                value={v.stock}
                onChange={(e) => modifier(i, { stock: e.target.value })}
              />
            )}
          </div>

          <CaseACocher
            className="mt-3"
            checked={v.actif}
            onChange={(e) => modifier(i, { actif: e.target.checked })}
          >
            Format disponible à la vente
          </CaseACocher>

          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="text-sm font-semibold text-slate-700">Prix dégressifs (facultatif)</p>
            {v.paliers.map((p, k) => (
              <div key={p.cle} className="mt-2 flex items-end gap-2">
                <Champ
                  className="flex-1"
                  label="À partir de (quantité)"
                  type="number"
                  inputMode="numeric"
                  value={p.quantite_a_partir_de}
                  onChange={(e) => modifierPalier(i, k, { quantite_a_partir_de: e.target.value })}
                />
                <Champ
                  className="flex-1"
                  label="Prix l’unité"
                  type="number"
                  inputMode="numeric"
                  value={p.prix_unitaire}
                  onChange={(e) => modifierPalier(i, k, { prix_unitaire: e.target.value })}
                />
                <button
                  type="button"
                  aria-label="Retirer ce prix dégressif"
                  onClick={() => modifier(i, { paliers: v.paliers.filter((_, m) => m !== k) })}
                  className="size-12 shrink-0 text-2xl leading-none text-slate-400"
                >
                  ×
                </button>
              </div>
            ))}
            <Bouton
              variante="secondaire"
              className="mt-2 w-full"
              onClick={() => modifier(i, { paliers: [...v.paliers, palierVide()] })}
            >
              Ajouter un prix dégressif
            </Bouton>
          </div>
        </div>
      ))}

      <Bouton variante="secondaire" className="w-full" onClick={() => onChange([...variantes, varianteVide()])}>
        Ajouter un format
      </Bouton>
    </div>
  )
}