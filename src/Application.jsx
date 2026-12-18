import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import PageEnConstruction from './composants/commun/PageEnConstruction.jsx'
import MiseEnPageClient from './composants/miseEnPage/MiseEnPageClient.jsx'
import MiseEnPageVendeur from './composants/miseEnPage/MiseEnPageVendeur.jsx'
import RouteProtegee from './composants/miseEnPage/RouteProtegee.jsx'
import FournisseurAuthentification from './contextes/ContexteAuthentification.jsx'
import Accueil from './pages/client/Accueil.jsx'
import Connexion from './pages/client/Connexion.jsx'
import Inscription from './pages/client/Inscription.jsx'
import Profil from './pages/client/Profil.jsx'
import FicheProduit from './pages/client/FicheProduit.jsx'
import FournisseurPanier from './contextes/FournisseurPanier.jsx'
import Catalogue from './pages/client/Catalogue.jsx'
import Panier from './pages/client/Panier.jsx'
import ValidationCommande from './pages/client/ValidationCommande.jsx'
import ConfirmationCommande from './pages/client/ConfirmationCommande.jsx'
import MesCommandes from './pages/client/MesCommandes.jsx'
import SuiviCommande from './pages/client/SuiviCommande.jsx'
import TableauDeBord from './pages/vendeur/TableauDeBord.jsx'
import Commandes from './pages/vendeur/Commandes.jsx'
import DetailCommande from './pages/vendeur/DetailCommande.jsx'
import Produits from './pages/vendeur/Produits.jsx'
import FormulaireProduit from './pages/vendeur/FormulaireProduit.jsx'
import Gestion from './pages/vendeur/Gestion.jsx'
import Stock from './pages/vendeur/Stock.jsx'
import PageReferentiel from './pages/vendeur/PageReferentiel.jsx'

function Application() {
  return (
    <BrowserRouter>
      <FournisseurAuthentification>
        <FournisseurPanier>
          <Routes>
            {/* Pages sans barre du bas */}
            <Route path="/connexion" element={<Connexion />} />
            <Route path="/inscription" element={<Inscription />} />

            {/* Espace client */}
            <Route element={<MiseEnPageClient />}>
              <Route index element={<Accueil />} />
              <Route path="catalogue" element={<Catalogue />} />
              <Route path="produit/:id" element={<FicheProduit />} />
              <Route path="panier" element={<Panier />} />
              <Route path="compte" element={<Profil />} />
              <Route element={<RouteProtegee />}>
                <Route path="commande" element={<ValidationCommande />} />
                <Route path="commande/confirmation/:id" element={<ConfirmationCommande />} />
                <Route path="mes-commandes" element={<MesCommandes />} />
                <Route path="mes-commandes/:id" element={<SuiviCommande />} />
                <Route path="messages" element={<PageEnConstruction titre="Messages" jour={10} />} />
              </Route>
            </Route>

            {/* Espace vendeur : réservé au rôle vendeur */}
            <Route path="vendeur" element={<RouteProtegee role="vendeur" />}>
              <Route element={<MiseEnPageVendeur />}>
                <Route index element={<TableauDeBord />} />
                <Route path="commandes" element={<Commandes />} />
                <Route path="commandes/:id" element={<DetailCommande />} />
                <Route path="produits" element={<Produits />} />
                <Route path="produits/nouveau" element={<FormulaireProduit />} />
                <Route path="produits/:id" element={<FormulaireProduit />} />
                <Route path="gestion" element={<Gestion />} />
                <Route path="gestion/stock" element={<Stock />} />
                <Route path="gestion/:nom" element={<PageReferentiel />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </FournisseurPanier>
      </FournisseurAuthentification>
    </BrowserRouter>
  )
}

export default Application