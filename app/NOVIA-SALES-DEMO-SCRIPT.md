# NOVIA — Script commercial de qualification, 12 à 15 minutes

Support écrit ajouté pendant la qualification du Lot B. Il utilise exclusivement les écrans et commandes existants ; il ne constitue pas un nouveau mode commercial intégré. Le guide historique en 18 étapes et `DEMO-SCRIPT.md` sont préservés.

## Préparation

Ouvrir `/pro` dans le build démo local. DÉMO → Réinitialiser → confirmer. Vérifier 330 € pour la journée, dont 295 € réservé et 35 € confirmé ; 80 € potentiel à récupérer ; 245 € attribué ce mois, dont 0 € confirmé. Les chiffres sont fictifs ; la date du salon reste le 19 novembre 2026 à 15h10, quel que soit le jour de présentation. Ne saisir que des coordonnées synthétiques.

## Parcours principal

| Temps | Écran et geste vérifié | Message à transmettre et limite |
|---|---|---|
| 0:00–1:30 | Cockpit `/pro`, puis commandes DÉMO | « NOVIA vise la croissance de l'établissement : attirer, convertir, fidéliser et développer sa réputation. Voici le salon fictif NOVIA Nails et Léa. » Le panneau annonce l'état réel des domaines. |
| 1:30–2:30 | Avant NOVIA, récit oral ; journée et actions visibles | Annulations à suivre, créneaux libres, demandes qui attendent, retour des clientes. Le récit est une situation fictive : aucun gain mesuré avant/après ni causalité n'est annoncé. Un comparatif avant/après intégré manque encore. |
| 2:30–4:00 | `/pro/novia` : carte Manon Dupuis, « Le temps passe », « Elle réserve » | Annulation → récupération → nouvelle réservation dans le moteur local. Le revenu reste réservé. Réinitialiser avant la scène suivante pour préserver un point de départ reproductible. |
| 4:00–6:00 | `/pro` : Julie Martin → « Absente » → « Suivre la récupération » → « Le temps passe » → « Elle réserve » | La professionnelle atteste l'absence ; aucune présence n'est déduite de l'heure. La récupération utilise le moteur existant, les messages restent simulés. |
| 6:00–7:30 | `/pro/novia` : « Remplir ce créneau » → « Proposer ce créneau » | SmartFill affiche les personnes éligibles/contactables et exclut opposition, absence de consentement et main humaine. Emma réserve dans la simulation ; ce n'est pas un SmartFill autonome de production. |
| 7:30–9:00 | `/pro/messages/conv-c13` : reprendre puis rendre la main ; fiche Louise accessible depuis Clientes | Le moteur met en pause puis revérifie. La fiche de Louise et l'entonnoir montrent une opposition déjà présente. L'interface ne propose pas de saisie libre d'un message entrant STOP dans ce parcours : sa réception effective est testée automatiquement, pas jouée par un nouveau bouton. |
| 9:00–10:30 | `/pro/revenue` : les trois niveaux et le détail des sources | Potentiel ≠ réservé ≠ confirmé. Un rendez-vous ne devient pas confirmé à sa création ; il faut une prestation attestée et une preuve de paiement fictive dans la démo. L'attribution ne prouve pas une causalité et ne mesure aucune rentabilité réelle. |
| 10:30–12:30 | DÉMO → Périmètre commercial ; offre et roadmap en complément | Retention partiel ; Reputation, Referral et Campaigns futurs. Expliquer les trois options Reputation avec/sans Google, sans manipuler d'avis. Ni programme de parrainage ni concours complet ne fonctionne aujourd'hui. |
| 12:30–15:00 | Option : `/pro/voice`, simuler un appel, lien agenda ; puis reset | L'appel est scripté. Un clic doit créer exactement un appel et un rendez-vous. Aucun service téléphonique n'est connecté. Le reset restaure le jeu de départ. |

Branche Acquire facultative : montrer le site, la galerie et une réservation avec `qa-sales@example.invalid`. Cette réservation fonctionne localement ; le pipeline d'acquisition complet reste manquant. Ne pas ajouter de demande réelle.

## Ce qui reste à intégrer dans un véritable mode commercial dédié

Point d'entrée identifiable, scénario commercial court distinct du guide historique, vue avant/après, étapes de vision de croissance et démonstration explicite du STOP reçu. Ces éléments ne sont pas prouvés par le panneau ajouté en `ec4b31e`. Leur absence ne bloque pas la construction du produit pour cause de retour prospect manquant ; elle doit être traitée comme un écart produit soumis à validation.
