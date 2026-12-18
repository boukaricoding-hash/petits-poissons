import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Bouton from '../../composants/commun/Bouton.jsx'
import Champ from '../../composants/commun/Champ.jsx'
import Chargement from '../../composants/commun/Chargement.jsx'
import MessageErreur from '../../composants/commun/MessageErreur.jsx'
import ResumeCommande from '../../composants/panier/ResumeCommande.jsx'
import { useAuthentification } from '../../crochets/useAuthentification.js'
import { useLignesPanier } from '../../crochets/useLignesPanier'
import { usePanier } from '../../crochets/usePanier'
import {
  chargerAdresses,
  chargerCreneaux,
  chargerZones,
  creerCommande,
  enregistrerAdresse,
  verifierCoupon,
} from '../../services/serviceCommandes'
import { formaterPrix } from '../../utilitaires/formaterPrix'
import { afficherTelephone } from '../../utilitaires/validations.js'

const CHAMP_SELECTION =
  'min-h-12 w-full rounded-xl border border-gray-300 bg-white px-3 text-base outline-none focus:border-marine focus:ring-2 focus:ring-marine/30'

const MODES_PAIEMENT = [
  { valeur: 'especes', libelle: 'Espèces' },
  { valeur: 'mobile_money', libelle: 'Mobile money' },
]

function classesCarte(actif) {
  return `flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3 ${
    actif ? 'border-marine bg-marine/10' : 'border-gray-200 bg-white'
  }`
}

export default function ValidationCommande() {
  const navigate = useNavigate()
  const { utilisateur, profil } = useAuthentification()
  const { lignes: lignesPanier, vider } = usePanier()
  const { lignes, sousTotal, nombreProblemes, chargement, erreur } = useLignesPanier()
  const idUtilisateur = utilisateur?.id ?? null

  const [reference, setReference] = useState({
    pret: false,
    erreur: '',
    zones: [],
    creneaux: [],
    adresses: [],
  })
  const [choixAdresse, setChoixAdresse] = useState(null)
  const [quartier, setQuartier] = useState('')
  const [repere, setRepere] = useState('')
  const [details, setDetails] = useState('')
  const [enregistrer, setEnregistrer] = useState(true)
  const [zoneId, setZoneId] = useState('')
  const [creneauId, setCreneauId] = useState('')
  const [mode, setMode] = useState('especes')
  const [note, setNote] = useState('')
  const [codeSaisi, setCodeSaisi] = useState('')
  const [coupon, setCoupon] = useState(null)
  const [messageCoupon, setMessageCoupon] = useState('')
  const [verifCoupon, setVerifCoupon] = useState(false)
  const [erreurs, setErreurs] = useState({})
  const [erreurGenerale, setErreurGenerale] = useState('')
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    if (!idUtilisateur) return undefined
    let annule = false
    Promise.all([chargerZones(), chargerCreneaux(), chargerAdresses(idUtilisateur)])
      .then(([zones, creneaux, adresses]) => {
        if (!annule) setReference({ pret: true, erreur: '', zones, creneaux, adresses })
      })
      .catch((e) => {
        if (!annule) {
          setReference({ pret: true, erreur: e.message, zones: [], creneaux: [], adresses: [] })
        }
      })
    return () => {
      annule = true
    }
  }, [idUtilisateur])

  const { zones, creneaux, adresses } = reference
  const parDefaut = adresses.find((a) => a.par_defaut) ?? adresses[0]
  const choix = choixAdresse ?? parDefaut?.id ?? 'nouvelle'
  const adresseChoisie = adresses.find((a) => a.id === choix) ?? null
  const zone = zones.find((z) => z.id === zoneId) ?? null
  const frais = zone ? Number(zone.frais) : null
  const remise = coupon ? Math.min(coupon.remise, sousTotal) : 0
  const total = Math.max(sousTotal + (frais ?? 0) - remise, 0)

  function modifierCode(valeur) {
    setCodeSaisi(valeur)
    setCoupon(null)
    setMessageCoupon('')
  }

  async function appliquerCoupon() {
    const code = codeSaisi.trim()
    if (!code) return
    setVerifCoupon(true)
    setMessageCoupon('')
    try {
      const resultat = await verifierCoupon(code, sousTotal)
      if (resultat.valide) {
        setCoupon({ code, remise: Number(resultat.remise) })
        setMessageCoupon(`Code appliqué : − ${formaterPrix(resultat.remise)}`)
      } else {
        setCoupon(null)
        setMessageCoupon(resultat.message)
      }
    } catch {
      setCoupon(null)
      setMessageCoupon('Impossible de vérifier le code. Réessayez.')
    } finally {
      setVerifCoupon(false)
    }
  }

  async function soumettre(evenement) {
    evenement.preventDefault()
    setErreurGenerale('')

    const problemes = {}
    if (!zoneId) problemes.zone = 'Choisissez votre zone de livraison.'
    if (!adresseChoisie && quartier.trim().length < 2) problemes.quartier = 'Indiquez votre quartier.'
    if (codeSaisi.trim() && !coupon) {
      problemes.coupon = 'Appliquez votre code promo, ou videz le champ.'
    }
    setErreurs(problemes)
    if (Object.keys(problemes).length > 0) return

    const adresse = adresseChoisie
      ? { quartier: adresseChoisie.quartier, repere: adresseChoisie.repere, details: adresseChoisie.details }
      : { quartier: quartier.trim(), repere: repere.trim(), details: details.trim() }

    setEnvoi(true)
    try {
      const commande = await creerCommande({
        lignes: lignes.map((l) => ({ variante_id: l.varianteId, quantite: l.quantite })),
        zoneId,
        creneauId: creneauId || null,
        modePaiement: mode,
        ...adresse,
        note: note.trim(),
        codeCoupon: coupon?.code ?? null,
      })
      if (!adresseChoisie && enregistrer) {
        try {
          await enregistrerAdresse(idUtilisateur, adresse, adresses.length === 0)
        } catch (e) {
          console.error('Adresse non enregistrée :', e.message)
        }
      }
      vider()
      navigate(`/commande/confirmation/${commande.id}`, { replace: true })
    } catch (e) {
      setErreurGenerale(e.message)
    } finally {
      setEnvoi(false)
    }
  }

  if (lignesPanier.length === 0) {
    return (
      <div className="mx-auto max-w-sm px-4 py-12 text-center">
        <p className="text-gray-700">Votre panier est vide.</p>
        <Link to="/catalogue" className="mt-4 inline-block font-semibold text-marine-clair">
          Voir le catalogue
        </Link>
      </div>
    )
  }

  if (chargement || !reference.pret) return <Chargement message="Préparation de votre commande…" />

  if (erreur || reference.erreur) {
    return (
      <div className="mx-auto max-w-sm px-4 py-10">
        <MessageErreur>{erreur || reference.erreur}</MessageErreur>
      </div>
    )
  }

  if (nombreProblemes > 0) {
    return (
      <div className="mx-auto max-w-sm px-4 py-10 text-center">
        <p className="text-gray-700">
          Certains produits de votre panier ne sont plus disponibles dans la quantité demandée.
        </p>
        <Link
          to="/panier"
          className="mt-4 flex min-h-12 items-center justify-center rounded-xl bg-marine font-semibold text-white"
        >
          Corriger mon panier
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-32 pt-4">
      <Link to="/panier" className="text-sm font-medium text-marine-clair">
        ← Retour au panier
      </Link>
      <h1 className="mt-2 text-xl font-bold text-marine">Valider la commande</h1>
      <p className="mt-1 text-sm text-gray-600">
        Nous vous joindrons au {afficherTelephone(profil?.telephone)}.
      </p>

      <form onSubmit={soumettre} noValidate className="mt-4 space-y-4">
        <section className="rounded-xl bg-white p-4">
          <h2 className="font-bold text-marine">1. Adresse de livraison</h2>
          <div className="mt-3 space-y-2">
            {adresses.map((a) => (
              <label key={a.id} className={classesCarte(choix === a.id)}>
                <input
                  type="radio"
                  name="adresse"
                  checked={choix === a.id}
                  onChange={() => setChoixAdresse(a.id)}
                  className="mt-1 size-5 accent-marine"
                />
                <span>
                  <span className="block font-medium text-gray-800">
                    {a.libelle} · {a.quartier}
                  </span>
                  {a.repere && <span className="block text-sm text-gray-600">{a.repere}</span>}
                </span>
              </label>
            ))}
            {adresses.length > 0 && (
              <label className={classesCarte(choix === 'nouvelle')}>
                <input
                  type="radio"
                  name="adresse"
                  checked={choix === 'nouvelle'}
                  onChange={() => setChoixAdresse('nouvelle')}
                  className="mt-1 size-5 accent-marine"
                />
                <span className="font-medium text-gray-800">Nouvelle adresse</span>
              </label>
            )}
          </div>

          {!adresseChoisie && (
            <div className="mt-3 space-y-3">
              <Champ
                label="Quartier"
                value={quartier}
                onChange={(e) => setQuartier(e.target.value)}
                erreur={erreurs.quartier}
                autoComplete="off"
              />
              <Champ
                label="Repère (facultatif)"
                placeholder="Près de la pharmacie, maison bleue…"
                value={repere}
                onChange={(e) => setRepere(e.target.value)}
              />
              <Champ
                label="Précisions (facultatif)"
                placeholder="Rue, portail, étage…"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
              />
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={enregistrer}
                  onChange={(e) => setEnregistrer(e.target.checked)}
                  className="size-5 accent-marine"
                />
                Enregistrer cette adresse pour la prochaine fois
              </label>
            </div>
          )}
        </section>

        <section className="rounded-xl bg-white p-4">
          <h2 className="font-bold text-marine">2. Livraison</h2>
          <div className="mt-3">
            <label htmlFor="zone" className="mb-1 block text-sm font-medium text-slate-700">
              Zone de livraison
            </label>
            <select
              id="zone"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className={CHAMP_SELECTION}
            >
              <option value="">Choisissez votre zone…</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.nom} · {formaterPrix(z.frais)}
                  {z.delai_estime ? ` (${z.delai_estime})` : ''}
                </option>
              ))}
            </select>
            {erreurs.zone && <p className="mt-1 text-sm text-red-600">{erreurs.zone}</p>}
            {zones.length === 0 && (
              <p className="mt-1 text-sm text-red-600">
                Aucune zone de livraison n’est disponible pour le moment. Contactez le vendeur.
              </p>
            )}
          </div>
          {creneaux.length > 0 && (
            <div className="mt-3">
              <label htmlFor="creneau" className="mb-1 block text-sm font-medium text-slate-700">
                Créneau souhaité (facultatif)
              </label>
              <select
                id="creneau"
                value={creneauId}
                onChange={(e) => setCreneauId(e.target.value)}
                className={CHAMP_SELECTION}
              >
                <option value="">Peu importe</option>
                {creneaux.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.libelle}
                  </option>
                ))}
              </select>
            </div>
          )}
        </section>

        <section className="rounded-xl bg-white p-4">
          <h2 className="font-bold text-marine">3. Paiement</h2>
          <p className="mt-1 text-sm text-gray-600">
            Vous payez avant la livraison, puis vous le dites au vendeur dans le chat.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {MODES_PAIEMENT.map((m) => (
              <label key={m.valeur} className={classesCarte(mode === m.valeur)}>
                <input
                  type="radio"
                  name="mode"
                  checked={mode === m.valeur}
                  onChange={() => setMode(m.valeur)}
                  className="mt-1 size-5 accent-marine"
                />
                <span className="font-medium text-gray-800">{m.libelle}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-white p-4">
          <h2 className="font-bold text-marine">4. Code promo et note</h2>
          <div className="mt-3 flex items-end gap-2">
            <Champ
              className="flex-1"
              label="Code promo (facultatif)"
              value={codeSaisi}
              onChange={(e) => modifierCode(e.target.value)}
              autoCapitalize="characters"
              autoComplete="off"
            />
            <Bouton
              variante="secondaire"
              onClick={appliquerCoupon}
              enChargement={verifCoupon}
              disabled={!codeSaisi.trim()}
            >
              Appliquer
            </Bouton>
          </div>
          {messageCoupon && (
            <p className={`mt-1 text-sm ${coupon ? 'text-emerald-700' : 'text-red-600'}`}>
              {messageCoupon}
            </p>
          )}
          {erreurs.coupon && <p className="mt-1 text-sm text-red-600">{erreurs.coupon}</p>}

          <label htmlFor="note" className="mb-1 mt-4 block text-sm font-medium text-slate-700">
            Note pour le vendeur (facultatif)
          </label>
          <textarea
            id="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Par exemple : bien nettoyer les poissons"
            className="w-full rounded-xl border border-gray-300 bg-white p-3 text-base outline-none focus:border-marine focus:ring-2 focus:ring-marine/30"
          />
        </section>

        <section>
          <h2 className="mb-2 font-bold text-marine">Récapitulatif</h2>
          <ul className="mb-2 space-y-1 rounded-xl bg-white p-4 text-sm text-gray-700">
            {lignes.map((l) => (
              <li key={l.varianteId} className="flex justify-between gap-3">
                <span>
                  {l.quantite} × {l.produit.nom} ({l.variante.nom})
                </span>
                <span className="shrink-0 font-medium">{formaterPrix(l.total)}</span>
              </li>
            ))}
          </ul>
          <ResumeCommande sousTotal={sousTotal} frais={frais} remise={remise} total={total} />
        </section>

        <MessageErreur>{erreurGenerale}</MessageErreur>
        {erreurGenerale && (
          <Link to="/panier" className="block text-center text-sm font-semibold text-marine-clair">
            Vérifier mon panier
          </Link>
        )}

        <Bouton type="submit" enChargement={envoi} disabled={zones.length === 0} className="w-full">
          Confirmer la commande · {formaterPrix(total)}
        </Bouton>
      </form>
    </div>
  )
}
