import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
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
import Discussion from './pages/client/Discussion.jsx'
import Notifications from './pages/commun/Notifications.jsx'
import TableauDeBord from './pages/vendeur/TableauDeBord.jsx'
import Commandes from './pages/vendeur/Commandes.jsx'
import DetailCommande from './pages/vendeur/DetailCommande.jsx'
import Produits from './pages/vendeur/Produits.jsx'
import FormulaireProduit from './pages/vendeur/FormulaireProduit.jsx'
import Gestion from './pages/vendeur/Gestion.jsx'
import Stock from './pages/vendeur/Stock.jsx'
import PageReferentiel from './pages/vendeur/PageReferentiel.jsx'
import Discussions from './pages/vendeur/Discussions.jsx'
import DiscussionVendeur from './pages/vendeur/DiscussionVendeur.jsx'
import APropos from './pages/client/APropos.jsx'
import Faq from './pages/client/Faq.jsx'
import PageLegale from './pages/client/PageLegale.jsx'
import PageSimple from './pages/vendeur/PageSimple.jsx'
import ParametresBoutique from './pages/vendeur/ParametresBoutique.jsx'
import Statistiques from './pages/vendeur/Statistiques.jsx'
import PhotosBoutique from './pages/vendeur/PhotosBoutique.jsx'
import Adresses from './pages/client/Adresses.jsx'
import Favoris from './pages/client/Favoris.jsx'
import Installation from './pages/client/Installation.jsx'
import InvitationMiseAJour from './composants/miseEnPage/InvitationMiseAJour.jsx'
import IndicateurHorsLigne from './composants/miseEnPage/IndicateurHorsLigne.jsx'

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
              <Route path="apropos" element={<APropos />} />
              <Route path="faq" element={<Faq />} />
              <Route path="installation" element={<Installation />} />
              <Route path="infos/:slug" element={<PageLegale />} />
              <Route element={<RouteProtegee />}>
                <Route path="commande" element={<ValidationCommande />} />
                <Route path="commande/confirmation/:id" element={<ConfirmationCommande />} />
                <Route path="mes-commandes" element={<MesCommandes />} />
                <Route path="mes-commandes/:id" element={<SuiviCommande />} />
                <Route path="messages" element={<Discussion />} />
                <Route path="adresses" element={<Adresses />} />
                <Route path="favoris" element={<Favoris />} />
                <Route path="notifications" element={<Notifications />} />
              </Route>
            </Route>

            {/* Espace vendeur : réservé au rôle vendeur */}
            <Route path="vendeur" element={<RouteProtegee role="vendeur" />}>
              <Route element={<MiseEnPageVendeur />}>
                <Route index element={<TableauDeBord />} />
                <Route path="commandes" element={<Commandes />} />
                <Route path="commandes/:id" element={<DetailCommande />} />
                <Route path="messages" element={<Discussions />} />
                <Route path="messages/:id" element={<DiscussionVendeur />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="produits" element={<Produits />} />
                <Route path="produits/nouveau" element={<FormulaireProduit />} />
                <Route path="produits/:id" element={<FormulaireProduit />} />
                <Route path="gestion" element={<Gestion />} />
                <Route path="gestion/stock" element={<Stock />} />
                <Route path="gestion/boutique" element={<ParametresBoutique />} />
                <Route path="gestion/statistiques" element={<Statistiques />} />
                <Route path="gestion/photos" element={<PhotosBoutique />} />
                <Route path="gestion/liste/:nom" element={<PageSimple />} />
                <Route path="gestion/:nom" element={<PageReferentiel />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <IndicateurHorsLigne />
          <InvitationMiseAJour />
        </FournisseurPanier>
      </FournisseurAuthentification>
    </BrowserRouter>
  )
}

export default Application