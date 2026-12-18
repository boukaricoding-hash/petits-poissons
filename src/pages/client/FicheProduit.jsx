import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import Etiquette from '../../composants/commun/Etiquette'
import BlocAchat from '../../composants/produit/BlocAchat'
import BoutonFavori from '../../composants/produit/BoutonFavori'
import Etoiles from '../../composants/produit/Etoiles'
import GalerieMedias from '../../composants/produit/GalerieMedias'
import SectionAvis from '../../composants/produit/SectionAvis'
import SectionProduits from '../../composants/produit/SectionProduits'
import { useAvis } from '../../crochets/useAvis'
import { useProduit } from '../../crochets/useProduit'
import { useProduits } from '../../crochets/useProduits'
import { etiquettesDuProduit, trierProduits } from '../../utilitaires/produits'

function Squelette() {
  return (
    <div className="mx-auto max-w-xl animate-pulse" aria-hidden="true">
      <div className="aspect-square bg-gray-200" />
      <div className="space-y-3 p-4">
        <div className="h-6 w-2/3 rounded bg-gray-200" />
        <div className="h-4 w-full rounded bg-gray-200" />
        <div className="h-12 w-full rounded bg-gray-200" />
      </div>
    </div>
  )
}

function Introuvable({ message }) {
  return (
    <div className="px-4 py-10 text-center">
      <p className="text-gray-700">{message}</p>
      <Link to="/catalogue" className="mt-4 inline-block font-semibold text-marine-clair">
        Retour au catalogue
      </Link>
    </div>
  )
}

function FicheContenu({ id }) {
  const { produit, chargement, erreur } = useProduit(id)
  const { avis, recharger } = useAvis(id)
  const { produits } = useProduits()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  if (chargement) return <Squelette />
  if (erreur) return <Introuvable message={erreur} />
  if (!produit) return <Introuvable message="Ce produit n’existe pas ou n’est plus disponible." />

  const valides = avis.filter((a) => a.valide)
  const moyenne = valides.length
    ? valides.reduce((total, a) => total + a.note, 0) / valides.length
    : 0
  const etiquettes = etiquettesDuProduit(produit)
  const attributs = produit.attributs_produit || []
  const similaires = trierProduits(
    produits.filter(
      (p) => p.id !== produit.id && p.categorie_id && p.categorie_id === produit.categorie_id
    ),
    'pertinence'
  ).slice(0, 8)

  return (
    <div className="mx-auto max-w-xl pb-32">
      <Link to="/catalogue" className="block px-4 py-3 text-sm font-medium text-marine-clair">
        ← Catalogue
      </Link>

      <GalerieMedias medias={produit.medias_produit} nom={produit.nom} />

      <div className="px-4">
        {etiquettes.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {etiquettes.map((e) => (
              <Etiquette key={e.cle} etiquette={e} />
            ))}
          </div>
        )}

        <div className="mt-2 flex items-start justify-between gap-3">
          <h1 className="text-2xl font-bold text-marine">{produit.nom}</h1>
          <BoutonFavori produitId={produit.id} />
        </div>

        {valides.length > 0 && (
          <p className="mt-1 flex items-center gap-2 text-sm text-gray-600">
            <Etoiles note={moyenne} />
            {moyenne.toFixed(1).replace('.', ',')} ({valides.length} avis)
          </p>
        )}

        {produit.description_courte && <p className="mt-2 text-gray-700">{produit.description_courte}</p>}

        <BlocAchat produit={produit} />

        {produit.description_longue && (
          <section className="mt-8">
            <h2 className="text-lg font-bold text-marine">Description</h2>
            <p className="mt-2 whitespace-pre-line text-gray-700">{produit.description_longue}</p>
          </section>
        )}

        {(attributs.length > 0 || produit.origine) && (
          <section className="mt-8">
            <h2 className="text-lg font-bold text-marine">Caractéristiques</h2>
            <dl className="mt-2 divide-y divide-gray-100 rounded-xl bg-white">
              {produit.origine && (
                <div className="flex justify-between gap-4 px-3 py-2 text-sm">
                  <dt className="text-gray-500">Origine</dt>
                  <dd className="text-right font-medium text-gray-800">{produit.origine}</dd>
                </div>
              )}
              {attributs.map((a) => (
                <div key={a.id} className="flex justify-between gap-4 px-3 py-2 text-sm">
                  <dt className="text-gray-500">{a.nom}</dt>
                  <dd className="text-right font-medium text-gray-800">{a.valeur}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <SectionAvis produitId={produit.id} avis={avis} recharger={recharger} />
      </div>

      <SectionProduits titre="Produits similaires" produits={similaires} />
    </div>
  )
}

// La cle force un affichage neuf quand on passe d'un produit a un autre
export default function FicheProduit() {
  const { id } = useParams()
  return <FicheContenu key={id} id={id} />
}
