# NOVIA — Offre commerciale de référence

Offre de référence issue du Lot A, consolidée par B/D puis E1 le 22 décembre 2026. Les tarifs restent des hypothèses non définitives.

## Promesse

NOVIA vise à devenir le système propriétaire de croissance des établissements sur rendez-vous : acquisition, conversion, fidélisation, réputation et développement commercial automatisé, avec contrôle humain et indicateurs traçables. La démonstration actuelle s'appuie surtout sur la réservation, Recovery et SmartFill simulé ; elle ne prouve pas encore la réalisation de toute cette vision.

Le produit mutualise un moteur d'événements, des règles, les consentements, les données et l'attribution. Les huit domaines ci-dessous sont des vues métier de ce socle, avec des noms de travail ; ils ne sont pas huit moteurs indépendants.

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

| Domaine | Vision | État prouvé aujourd'hui |
|---|---|---|
| Acquire | Acquisition, demandes entrantes, conversion et réservation | IMPLEMENTED AND TESTED localement : capture privée, qualification, pipeline persistant, réservation liée et W01 shadow ; aucune collecte ni communication réelle |
| Recovery | Rappels, annulations, absences et récupération | IMPLEMENTED AND TESTED dans le moteur local ; canaux réels BLOCKED BY EXTERNAL INTEGRATION |
| SmartFill | Proposer les créneaux libres aux personnes éligibles | DEMO ONLY pour le résultat ; règles de filtrage testées, orchestration autonome MISSING |
| Retention | Satisfaction, fidélité, prochain rendez-vous, réactivation | PARTIALLY IMPLEMENTED : retour conseillé ; séquences complètes MISSING |
| Reputation | Avis authentiques, témoignages et visibilité locale | MISSING ; accès Google BLOCKED BY EXTERNAL INTEGRATION |
| Referral | Parrainage et attribution après prestation validée | MISSING ; les sources fictives `referral` ne constituent pas un programme |
| Campaigns | Jeux-concours, anniversaires et campagnes saisonnières | MISSING |
| Voice | Agent téléphonique IA, option transversale | DEMO ONLY ; téléphonie réelle BLOCKED BY EXTERNAL INTEGRATION |

Ces statuts distinguent la logique locale testée de sa disponibilité réelle. Un écran, un libellé, une donnée fictive ou un type ne constitue pas un workflow livré. La roadmap détaille les sous-lots E1 à E7.

### Présent dans la démo locale

La démo fictive et resettable montre la réservation, l'agenda, une annulation, une absence, une récupération, un créneau libéré avec SmartFill simulé, les messages, la reprise humaine, STOP/consentement, une déclaration de paiement fictive, l'attribution et un appel Voice simulé. Aucun message, appel ou paiement n'est réel.

### Techniquement préparé mais non déployé

Le profil établissement, les statuts de preuve, les templates/FAQ, la readiness, l'import CSV prévisualisé, la saisie manuelle, l'API NOVIA, PostgreSQL, le mode shadow et la CI sont préparés ou testés localement. Ils ne constituent pas un service cloud déployé pour un établissement.

### Utilisable après intégration validée

Les communications réelles, la téléphonie, une synchronisation d'agenda, une preuve de paiement externe et les éventuels avis/parrainages dépendront de prestataires, consentements, domaine, sécurité et procédures validés séparément. Planity n'est pas connecté aujourd'hui.

### Encore à développer

La réactivation complète, la satisfaction, les demandes d'avis Google, le parrainage et un SmartFill autonome de production restent à spécifier ou à développer. Ils ne doivent pas être vendus comme opérationnels. Le parcours prospect E1 est fonctionnel et persistant dans l’espace pilote local avec données synthétiques ; il ne collecte pas de demandes externes et ne communique pas avec une cliente réelle.

## Périmètre cible de l'offre principale — à construire selon la roadmap

L'offre cible couvre les domaines de croissance, dans les limites de leur état réellement livré :

1. acquisition et conversion des demandes, lorsque la source est fournie ;
2. récupération des rendez-vous perdus et remplissage des créneaux ;
3. fidélisation et retour recommandé ;
4. réactivation des clientes inactives, quand les règles et le consentement le permettent ;
5. réputation et témoignages authentiques, avec ou sans fiche Google ;
6. parrainage et attribution après prestation ;
7. campagnes et jeux-concours avec consentement marketing facultatif ;
8. mesure du chiffre d'affaires attribuable, avec niveaux potentiel, réservé et confirmé. Voice reste une option transversale.

Ces éléments décrivent la cible ; ils ne doivent pas être facturés ou annoncés comme tous opérationnels aujourd'hui. Le niveau réellement activé dépend du code livré, des preuves de test, des informations vérifiées et des prestataires qualifiés.

## Agendas et communications

Le Lot D permet d’enregistrer un agenda faisant foi : Planity, autre agenda externe, agenda manuel ou NOVIA. L'objectif est la suppression de la double saisie ; cet objectif n'est pas encore atteint avec Planity. Depuis E1, la matrice persistante contient quatorze responsabilités (schéma2) ; sept capacités ont une garde effective, dont « suivi prospect » distinct des confirmations. Les profils antérieurs reçoivent cette nouvelle ligne inconnue. Les autres responsabilités préparent des parcours futurs. NOVIA inconnue, estimée ou non responsable ne prend pas l’initiative concernée. Cela n’active ni module futur ni transport réel. Voir `NOVIA-LOT-D-SETTINGS-MATRIX.md`. Notifications ou exports ne donnent pas une disponibilité temps réel.

La configuration guidée propose les modes autonome et accompagné sur le même profil, avec sauvegarde et reprise. La cible de moins de 30 minutes reste non mesurée. Les préférences Reputation A/B/C, parrainage et campagnes sont enregistrables mais leurs programmes ne sont pas développés. Les tarifs 149 € HT/mois et 290 € HT de mise en place restent des hypothèses commerciales.

## Reputation, Referral et Campaigns — engagements de conception

Reputation doit proposer trois configurations : A, fiche Google Business Profile vérifiée ; B, accompagnement à la création/vérification d'une fiche si l'établissement est éligible ; C, satisfaction et témoignages internes avec autorisation de publication sur son site. Une fiche Google n'est jamais obligatoire pour utiliser NOVIA. Les demandes d'avis doivent porter sur une expérience réelle, sans filtrage selon la satisfaction, faux avis, avis généré au nom d'une cliente, récompense ou promesse de classement. Sont prévus : nouveaux avis, évolution note/volume, réponses assistées validées humainement, alertes, thèmes récurrents et seuls indicateurs de visibilité effectivement accessibles. Aucun accès API ni causalité SEO n'est présumé.

Referral prévoit liens/codes, récompenses configurables, parrain/filleul, validation de prestation, attribution financière, prévention des doublons/abus, consentement et STOP. Les récompenses de parrainage restent distinctes des avis Google.

Campaigns prévoit pages, règlement, inscriptions, tirage traçable, récompenses, anniversaires, saisonnalité et conversion en rendez-vous. Le consentement marketing est distinct, facultatif et révocable ; ni participation ni récompense ne sont conditionnées à un avis Google. Les règles et critères d'acceptation restent à implémenter dans E5, E6 et E7.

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

- la vision de croissance, les huit domaines et leur état réel ;
- ce qui est inclus et ce qui est optionnel ;
- ce qui est simulé ou nécessite une intégration ;
- qu'elle garde la main et peut arrêter NOVIA ;
- comment les montants sont classés ;
- les étapes de configuration et la prochaine décision.

Ne pas annoncer de pilote autonome, de synchronisation Planity, de message envoyé, d'appel réel ou de résultat financier garanti avant la validation correspondante.
