-- =====================================================================
-- Textes de depart de la boutique (modifiables ensuite depuis l'application)
-- Ne remplace jamais un texte deja rempli.
-- =====================================================================

update parametres_boutique
set
  presentation = coalesce(presentation, $t$Je m'appelle Chabane Boukari. Je suis étudiant en BTS Informatique (Développement d'Applications et Gestion des Systèmes Informatiques) et développeur, basé à Avedji Limousine, à Lomé.
J'ai conçu et construit cette application moi-même, et je m'occupe de vos commandes de bout en bout : confirmation, suivi et livraison.$t$),
  histoire = coalesce(histoire, $t$Je ne me cache pas : mon nom, mon visage et mon parcours sont sur cette page, et vous pouvez me parler directement dans le chat de l'application à tout moment.
J'ai effectué un stage de développeur web chez DATA TRACE SERVICE, à Lomé, et j'ai déjà réalisé plusieurs applications mobiles et plateformes web.
Votre commande est suivie en direct : chaque étape (paiement confirmé, préparation, livraison) s'affiche dans l'application, et votre preuve de paiement reste dans le chat.$t$),
  conditions_paiement = coalesce(conditions_paiement, $t$Remboursement intégral si votre commande n'est pas livrée.
Pour une première commande, vous pouvez demander à payer à la livraison.
Vous envoyez votre preuve de paiement dans le chat, et je vous confirme sa réception dans l'application avant de préparer la commande.$t$),
  conditions_livraison = coalesce(conditions_livraison, $t$Les quartiers livrés et les frais de livraison s'affichent au moment de la validation de la commande. Vous choisissez un créneau, et vous suivez la commande en direct. En cas de retard, écrivez-moi dans le chat.$t$)
where id = 1;

insert into faq (question, reponse, ordre)
select v.question, v.reponse, v.ordre
from (values
  ($t$Est-ce que je risque de perdre mon argent ?$t$,
   $t$Non. La personne derrière l'application est identifiable (voir la page À propos), vous pouvez lui parler à tout moment dans le chat, et si votre commande n'est pas livrée, vous êtes remboursé intégralement.$t$, 1),
  ($t$Comment passer une commande ?$t$,
   $t$Choisissez vos produits, ajoutez-les au panier, puis validez la commande. Il faut un compte (nom, téléphone, mot de passe) pour valider.$t$, 2),
  ($t$Comment payer ?$t$,
   $t$Par espèces ou par mobile money, avant la livraison. Annoncez votre paiement dans le chat et envoyez la capture : la commande passe en « paiement confirmé » dès que je l'ai vérifié.$t$, 3),
  ($t$Comment suivre ma commande ?$t$,
   $t$Dans « Mes commandes » : chaque changement d'étape s'affiche en direct, et vous recevez une notification dans l'application.$t$, 4),
  ($t$J'ai oublié mon mot de passe, que faire ?$t$,
   $t$Contactez-moi directement : je peux le réinitialiser pour vous depuis mon espace.$t$, 5),
  ($t$Comment installer l'application sur mon téléphone ?$t$,
   $t$Sur Android, ouvrez le lien dans Chrome puis touchez « Installer ». Sur iPhone, ouvrez le lien dans Safari, touchez Partager puis « Sur l'écran d'accueil ».$t$, 6)
) as v(question, reponse, ordre)
where not exists (select 1 from faq);

insert into pages_legales (titre, slug, contenu) values
  ($t$Conditions d'achat et de paiement$t$, 'conditions-achat',
   $t$Commande : le catalogue et le panier sont ouverts à tous. Pour valider une commande, vous créez un compte avec votre nom, votre téléphone et un mot de passe.
Paiement : vous payez avant la livraison, en espèces ou par mobile money. Vous m'annoncez votre paiement dans le chat et vous envoyez la preuve de paiement. Votre commande passe en « paiement confirmé » dès que je l'ai vérifiée.
Remboursement : si votre commande n'est pas livrée, vous êtes remboursé intégralement. Si un produit est abîmé ou ne correspond pas à votre commande, écrivez-moi dans le chat le jour même.
Annulation : vous pouvez demander l'annulation tant que la commande n'est pas partie en livraison.$t$),
  ($t$Conditions de livraison$t$, 'livraison',
   $t$Zones et frais : les quartiers livrés et les frais de livraison s'affichent au moment de la validation de la commande.
Créneau : vous choisissez un créneau de livraison lors de la commande.
Suivi : chaque étape (en attente, paiement confirmé, en préparation, en livraison, livrée) s'affiche en direct dans l'application.
Retard ou problème : écrivez-moi dans le chat, je réponds dès que possible.$t$)
on conflict (slug) do nothing;