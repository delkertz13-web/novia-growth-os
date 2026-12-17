# NOVIA — Offre commerciale de référence

Document de travail du Lot A, à valider avant toute tarification définitive.

## Promesse

NOVIA aide les professionnelles de la beauté qui travaillent sur rendez-vous à transformer les demandes, les annulations et les clientes à suivre en actions claires, avec une validation humaine et une mesure honnête de ce qui est potentiel, réservé ou confirmé.

NOVIA n'est pas un agenda qui prétend tout remplacer. C'est un service accompagné par un produit propriétaire qui observe les situations de l'établissement, propose les suites prévues par ses règles et laisse la professionnelle décider.

## Ce que le professionnel achète

Une configuration accompagnée de NOVIA pour son établissement, comprenant :

- cadrage de l'activité, des prestations, des horaires, des règles et du ton de communication ;
- suivi de la journée et des clientes nécessitant une attention ;
- préparation des suites liées aux réservations, annulations, absences et créneaux libérés ;
- fiches de décision lisibles, consentements et STOP respectés ;
- reprise humaine à tout moment ;
- indicateurs séparant potentiel, réservé et confirmé ;
- accompagnement de démarrage et revue des premières règles.

La formule proposée est un abonnement mensuel par établissement, accompagné de frais de mise en place pouvant couvrir le cadrage, la configuration et la formation. Les montants ne sont pas codés dans le produit et restent à valider.

## Périmètre vendu, séparé du périmètre cible

### Vision NOVIA à terme

Les six piliers visés sont l'acquisition/conversion, la récupération/remplissage, la fidélisation, la réactivation, la réputation/parrainage et la mesure attribuable. Cette vision guide la feuille de route ; elle ne signifie pas que chaque pilier est déjà disponible.

### Présent dans la démo locale

La démo fictive et resettable montre la réservation, l'agenda, une annulation, une absence, une récupération, un créneau libéré avec SmartFill simulé, les messages, la reprise humaine, STOP/consentement, une déclaration de paiement fictive, l'attribution et un appel Voice simulé. Aucun message, appel ou paiement n'est réel.

### Techniquement préparé mais non déployé

Le profil établissement, les statuts de preuve, les templates/FAQ, la readiness, l'import CSV prévisualisé, la saisie manuelle, l'API NOVIA, PostgreSQL, le mode shadow et la CI sont préparés ou testés localement. Ils ne constituent pas un service cloud déployé pour un établissement.

### Utilisable après intégration validée

Les communications réelles, la téléphonie, une synchronisation d'agenda, une preuve de paiement externe et les éventuels avis/parrainages dépendront de prestataires, consentements, domaine, sécurité et procédures validés séparément. Planity n'est pas connecté aujourd'hui.

### Encore à développer

La réactivation complète, la satisfaction, les demandes d'avis Google, le parrainage, la conversion prospect complète et un SmartFill autonome de production restent à spécifier ou à développer. Ils ne doivent pas être vendus comme opérationnels.

## Inclus dans l'offre principale

Le socle commercial initial couvre les six piliers NOVIA :

1. acquisition et conversion des demandes, lorsque la source est fournie ;
2. récupération des rendez-vous perdus et remplissage des créneaux ;
3. fidélisation et retour recommandé ;
4. réactivation des clientes inactives, quand les règles et le consentement le permettent ;
5. préparation de la réputation et du parrainage, sans envoi réel tant que le canal n'est pas activé ;
6. mesure du chiffre d'affaires attribuable, avec niveaux potentiel, réservé et confirmé.

Le niveau réellement activé dépend des informations vérifiées avec l'établissement et des prestataires connectés. Une fonction affichée dans la démo n'est pas une promesse d'intégration déjà active.

## Options et éléments futurs

| Élément | Position commerciale | État actuel |
|---|---|---|
| NOVIA Voice | Option complémentaire à étudier | Simulation locale uniquement ; aucune téléphonie connectée |
| Agenda externe, dont Planity | Compatibilité à qualifier au cas par cas | Pas de synchronisation Planity ; saisie/import manuel possible selon le contexte |
| SMS, e-mail ou autre canal | Coût et activation séparés | Aucun envoi réel dans le périmètre actuel |
| Avis et parrainage | Pilier de la cible, activation future | Règles et attribution préparées ; parcours complet non livré |
| Paiement en ligne | Hors offre initiale | Aucun encaissement par NOVIA ; déclaration professionnelle ou preuve fictive de démo seulement |

## Configuration et accompagnement

La mise en place suit quatre étapes compréhensibles :

1. comprendre l'activité et les pertes de temps ou de rendez-vous ;
2. vérifier prestations, horaires, agenda de référence, règles, ton et FAQ ;
3. choisir ce que NOVIA peut proposer et ce qui doit rester sous validation ;
4. revoir les premières décisions et corriger les règles avec la professionnelle.

Les statuts internes UNKNOWN, ESTIMATED et VERIFIED sont présentés commercialement comme « à renseigner », « estimation de départ » et « confirmé avec vous ». Une estimation ne débloque pas une automatisation réelle.

## Responsabilités

NOVIA fournit le produit, les règles, les décisions explicables, le suivi et l'accompagnement convenus. La professionnelle fournit les informations exactes de son établissement, approuve les textes et règles, conserve la responsabilité de ses rendez-vous, de ses clientes, de ses consentements et de ses décisions commerciales.

NOVIA ne garantit aucun montant récupéré. Les chiffres de la démo sont fictifs. En production, une attribution indique qu'un rendez-vous correspond à une action NOVIA ; elle ne constitue pas à elle seule une preuve de causalité.

Sans source fiable de rendez-vous, NOVIA ne peut pas fonctionner de façon autonome sur les disponibilités. Une saisie ponctuelle peut suffire pour initialiser un contexte ou un petit test ; une mise à jour régulière devient nécessaire dès que les rendez-vous, annulations ou reports changent. Cette charge de saisie doit être évaluée avant de vendre un fonctionnement autour de Planity.

## Critères d'une proposition honnête

Une proposition peut être présentée comme prête à discuter lorsque la professionnelle comprend :

- le problème traité et les six piliers ;
- ce qui est inclus et ce qui est optionnel ;
- ce qui est simulé ou nécessite une intégration ;
- qu'elle garde la main et peut arrêter NOVIA ;
- comment les montants sont classés ;
- les étapes de configuration et la prochaine décision.

Ne pas annoncer de pilote autonome, de synchronisation Planity, de message envoyé, d'appel réel ou de résultat financier garanti avant la validation correspondante.
