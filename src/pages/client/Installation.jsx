import { Link } from 'react-router-dom'
import useInstallation, {
  estAppareilApple,
  estNavigateurIntegre,
  estSafariApple,
} from '../../crochets/useInstallation.js'

// Icone "Partager" de Safari (carre avec une fleche vers le haut)
function IconePartager() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="inline h-5 w-5 align-text-bottom text-marine-clair"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 15V3" />
      <path d="M8 7l4-4 4 4" />
      <path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
    </svg>
  )
}

function Etape({ numero, children }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-marine text-sm font-bold text-white">
        {numero}
      </span>
      <p className="flex-1 pt-0.5 text-sm text-gray-700">{children}</p>
    </li>
  )
}

function Carte({ titre, children }) {
  return (
    <section className="rounded-2xl border border-marine/15 bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-base font-bold text-marine">{titre}</h2>
      {children}
    </section>
  )
}

function SectionIphone() {
  return (
    <Carte titre="Sur iPhone (Safari)">
      <ol className="space-y-3">
        <Etape numero="1">
          Ouvrez ce site dans <strong>Safari</strong> (l’icône de boussole bleue), pas dans
          l’aperçu d’une autre application.
        </Etape>
        <Etape numero="2">
          Touchez le bouton <strong>Partager</strong> <IconePartager /> en bas de l’écran.
        </Etape>
        <Etape numero="3">
          Faites défiler le menu et touchez <strong>« Sur l’écran d’accueil »</strong>.
        </Etape>
        <Etape numero="4">
          Touchez <strong>« Ajouter »</strong> en haut à droite.
        </Etape>
        <Etape numero="5">
          Ouvrez ensuite Petits Poissons depuis son icône sur votre écran d’accueil : elle s’ouvre
          en plein écran.
        </Etape>
      </ol>
      {estAppareilApple && !estSafariApple && !estNavigateurIntegre && (
        <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          Vous n’utilisez pas Safari. Copiez l’adresse de ce site et ouvrez-la dans Safari pour
          retrouver ces étapes.
        </p>
      )}
    </Carte>
  )
}

function SectionAndroid({ peutInstaller, installer }) {
  return (
    <Carte titre="Sur Android (Chrome)">
      {peutInstaller ? (
        <button
          type="button"
          onClick={installer}
          className="mb-3 w-full rounded-xl bg-marine-clair px-4 py-3 text-base font-semibold text-white active:opacity-80"
        >
          Installer l’application
        </button>
      ) : null}
      <ol className="space-y-3">
        <Etape numero="1">
          Ouvrez ce site dans <strong>Chrome</strong>.
        </Etape>
        <Etape numero="2">
          Touchez le bouton <strong>« Installer »</strong> ci-dessus, ou ouvrez le menu{' '}
          <strong>⋮</strong> de Chrome puis <strong>« Installer l’application »</strong>.
        </Etape>
        <Etape numero="3">Confirmez : l’icône apparaît sur votre écran d’accueil.</Etape>
      </ol>
    </Carte>
  )
}

function Installation() {
  const { peutInstaller, installee, estApple, installer } = useInstallation()

  return (
    <div className="mx-auto max-w-md space-y-4 px-4 py-6">
      <header>
        <h1 className="text-2xl font-bold text-marine">Installer Petits Poissons</h1>
        <p className="mt-1 text-sm text-gray-600">
          Pas besoin de magasin d’applications : quelques secondes suffisent.
        </p>
      </header>

      {installee ? (
        <div className="rounded-2xl bg-green-50 p-4 text-sm text-green-800">
          L’application est déjà installée sur ce téléphone.{' '}
          <Link to="/" className="font-semibold underline">
            Retour à l’accueil
          </Link>
        </div>
      ) : null}

      {estNavigateurIntegre ? (
        <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
          Vous êtes dans le navigateur d’une autre application (Facebook, WhatsApp…).
          L’installation n’y marche pas : touchez le menu <strong>⋮</strong> ou l’icône de
          boussole, puis <strong>« Ouvrir dans le navigateur »</strong>.
        </div>
      ) : null}

      {/* Le mode d'emploi de votre telephone en premier */}
      {estApple ? (
        <>
          <SectionIphone />
          <SectionAndroid peutInstaller={peutInstaller} installer={installer} />
        </>
      ) : (
        <>
          <SectionAndroid peutInstaller={peutInstaller} installer={installer} />
          <SectionIphone />
        </>
      )}

      <Carte titre="Pourquoi installer ?">
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
          <li>Un accès direct depuis l’écran d’accueil, comme une vraie application.</li>
          <li>Un affichage en plein écran, sans barre d’adresse.</li>
          <li>Le suivi de vos commandes et le chat toujours à portée de main.</li>
        </ul>
      </Carte>
    </div>
  )
}

export default Installation