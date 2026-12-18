import { formaterPrix } from '../../utilitaires/formaterPrix'

// Sous-total, livraison, remise et total
export default function ResumeCommande({ sousTotal, frais = null, remise = 0, total }) {
  return (
    <dl className="rounded-xl bg-white p-4 text-sm">
      <div className="flex justify-between py-1">
        <dt className="text-gray-600">Sous-total</dt>
        <dd className="font-medium">{formaterPrix(sousTotal)}</dd>
      </div>
      {frais !== null && (
        <div className="flex justify-between py-1">
          <dt className="text-gray-600">Livraison</dt>
          <dd className="font-medium">{formaterPrix(frais)}</dd>
        </div>
      )}
      {remise > 0 && (
        <div className="flex justify-between py-1 text-emerald-700">
          <dt>Remise</dt>
          <dd className="font-medium">− {formaterPrix(remise)}</dd>
        </div>
      )}
      <div className="mt-2 flex justify-between border-t border-gray-100 pt-2 text-base font-bold text-marine">
        <dt>Total</dt>
        <dd>{formaterPrix(total)}</dd>
      </div>
    </dl>
  )
}
