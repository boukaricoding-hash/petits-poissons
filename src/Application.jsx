import BandeauInstallation from './composants/miseEnPage/BandeauInstallation.jsx'

// Page d'accueil provisoire : sert a verifier que React et Tailwind fonctionnent
function Application() {
  return (
    <>
      <main className="flex min-h-dvh flex-col items-center justify-center bg-sable p-6 text-center">
        <h1 className="text-3xl font-bold text-marine">Petits Poissons</h1>
        <p className="mt-2 text-gray-600">Le projet démarre.</p>
        <button
          type="button"
          className="mt-6 rounded-xl bg-marine-clair px-6 py-3 font-semibold text-white active:opacity-80"
        >
          Découvrir les poissons
        </button>
      </main>

      {/* Bandeau fixe en bas : invite a installer l'application */}
      <BandeauInstallation />
    </>
  )
}

export default Application