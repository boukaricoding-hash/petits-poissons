import { useState } from 'react'
import Bouton from './Bouton.jsx'
import MessageErreur from './MessageErreur.jsx'
import Modale from './Modale.jsx'

// Fenetre d'annulation d'une commande (a afficher seulement quand elle est ouverte :
// ses champs repartent a zero a chaque ouverture)
export default function ModaleAnnulation({
  numero,
  payee,
  enChargement,
  erreur,
  onConfirmer,
  onFermer,
}) {
  const [motif, setMotif] = useState('')
  const [remettreEnStock, setRemettreEnStock] = useState(true)
  const [erreurMotif, setErreurMotif] = useState('')

  function valider(evenement) {
    evenement.preventDefault()
    if (motif.trim().length < 3) {
      setErreurMotif('Indiquez le motif de l’annulation.')
      return
    }
    setErreurMotif('')
    onConfirmer(motif, remettreEnStock)
  }

  return (
    <Modale ouverte onFermer={onFermer} titre={`Annuler la commande ${numero}`}>
      <form onSubmit={valider} noValidate className="space-y-3">
        {payee && (
          <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Cette commande est déjà payée : un remboursement sera enregistré. Pensez à rendre
            l’argent au client.
          </p>
        )}

        <div>
          <label htmlFor="motif-annulation" className="mb-1 block text-sm font-medium text-slate-700">
            Motif de l’annulation
          </label>
          <textarea
            id="motif-annulation"
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Par exemple : client injoignable"
            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-base outline-none focus:border-[#0b4f6c] focus:ring-2 focus:ring-[#0b4f6c]/30"
          />
          {erreurMotif && <p className="mt-1 text-sm text-red-600">{erreurMotif}</p>}
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={remettreEnStock}
            onChange={(e) => setRemettreEnStock(e.target.checked)}
            className="size-5 accent-[#0b4f6c]"
          />
          Remettre les produits en stock
        </label>

        <MessageErreur>{erreur}</MessageErreur>

        <div className="grid grid-cols-2 gap-2">
          <Bouton variante="secondaire" onClick={onFermer} disabled={enChargement}>
            Retour
          </Bouton>
          <Bouton type="submit" variante="danger" enChargement={enChargement}>
            Annuler la commande
          </Bouton>
        </div>
      </form>
    </Modale>
  )
}