import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import Etiquette from '../../composants/commun/Etiquette'
import BlocAchat from '../../composants/produit/BlocAchat'
import GalerieMedias from '../../composants/produit/GalerieMedias'
import SectionAvis from '../../composants/produit/SectionAvis'
import SectionProduits from '../../composants/produit/SectionProduits'
import TexteRepliable from '../../composants/produit/TexteRepliable'
import { useAvis } from '../../crochets/useAvis'
import { useProduit } from '../../crochets/useProduit'
import { useProduits } from '../../crochets/useProduits'
import {
  etiquettesDuProduit,
  trierProduits,
  variantesActives,
} from '../../utilitaires/produits'

function Squelette() {
  return (
    <div className="mx-auto max-w-xl animate-pulse px-4 pt-3" aria-hidden="true">
      <div className="aspect-[4/3] rounded-3xl bg-gray-200" />
      <div className="mt-4 space-y-3">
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

// Une petite info (icone + texte) de la ligne sous le nom
function Info({ icone, children }) {
  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap">
      {icone}
      {children}
    </span>
  )
}

const ICONE = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

function IconeEtoile() {
  return (
    <svg {...ICONE} fill="currentColor" className="text-amber-500">
      <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
    </svg>
  )
}

function IconeLieu() {
  return (
    <svg {...ICONE} className="text-corail">
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.800 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  )
}

function IconeBoite() {
  return (
    <svg {...ICONE} className="text-marine-clair">
      <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.500Z" />
      <path d="m3 7.500 9 4.500 9-4.500M12 12v9" />
    </svg>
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
  const nombreFormats = variantesActives(produit).length
  const aDesInfos = valides.length > 0 || produit.origine || nombreFormats > 1
  const similaires = trierProduits(
    produits.filter(
      (p) => p.id !== produit.id && p.categorie_id && p.categorie_id === produit.categorie_id
    ),
    'pertinence'
  ).slice(0, 8)

  return (
    <div className="mx-auto max-w-xl pb-28">
      <GalerieMedias medias={produit.medias_produit} nom={produit.nom} produitId={produit.id} />

      <div className="px-4">
        {/* Prix + quantite sous la photo, puis le nom et les descriptions */}
        <BlocAchat produit={produit}>
          {etiquettes.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1">
              {etiquettes.map((e) => (
                <Etiquette key={e.cle} etiquette={e} />
              ))}
            </div>
          )}

          <h1 className="mt-4 text-xl font-bold leading-tight text-nuit">{produit.nom}</h1>

          {/* Trois infos sur une seule ligne */}
          {aDesInfos && (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
              {valides.length > 0 && (
                <Info icone={<IconeEtoile />}>
                  {moyenne.toFixed(1).replace('.', ',')} ({valides.length} avis)
                </Info>
              )}
              {produit.origine && <Info icone={<IconeLieu />}>{produit.origine}</Info>}
              {nombreFormats > 1 && <Info icone={<IconeBoite />}>{nombreFormats} formats</Info>}
            </div>
          )}

          {produit.description_courte && (
            <p className="mt-3 text-sm text-gray-700">{produit.description_courte}</p>
          )}

          {produit.description_longue && (
            <section className="mt-5">
              <h2 className="text-base font-bold text-nuit">Description</h2>
              <TexteRepliable className="mt-1.5">
                <p className="whitespace-pre-line text-sm leading-6 text-gray-700">
                  {produit.description_longue}
                </p>
              </TexteRepliable>
            </section>
          )}
        </BlocAchat>

        {(attributs.length > 0 || produit.origine) && (
          <section className="mt-6">
            <h2 className="text-base font-bold text-nuit">Caractéristiques</h2>
            <TexteRepliable className="mt-1.5" hauteur={132}>
              <dl className="divide-y divide-gray-100 rounded-2xl bg-white">
                {produit.origine && (
                  <div className="flex justify-between gap-4 px-3.5 py-2.5 text-sm">
                    <dt className="text-gray-500">Origine</dt>
                    <dd className="text-right font-medium text-gray-800">{produit.origine}</dd>
                  </div>
                )}
                {attributs.map((a) => (
                  <div key={a.id} className="flex justify-between gap-4 px-3.5 py-2.5 text-sm">
                    <dt className="text-gray-500">{a.nom}</dt>
                    <dd className="text-right font-medium text-gray-800">{a.valeur}</dd>
                  </div>
                ))}
              </dl>
            </TexteRepliable>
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