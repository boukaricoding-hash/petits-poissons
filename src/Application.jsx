import BandeauInstallation from './composants/miseEnPage/BandeauInstallation.jsx'
import Accueil from './pages/client/Accueil.jsx'

function Application() {
  return (
    <>
      <Accueil />

      {/* Bandeau fixe en bas : invite a installer l'application */}
      <BandeauInstallation />
    </>
  )
}

export default Application