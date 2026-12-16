# NOVIA SALES-READY — Gap analysis

Revue du **16/12/2026** de P1, P2, P3, la démonstration locale et la PR #7. Objectif : pouvoir présenter NOVIA pendant 10 à 15 minutes à une professionnelle beauté/ongles/esthétique inconnue, expliquer honnêtement la valeur, montrer une interface crédible et proposer une offre sans dépendre d'une intégration payante.

## Décision de périmètre

Le cloud reste volontairement **PENDING**. Aucun moyen de paiement, aucune ressource Scaleway, aucun GHL, Planity, SMS, Voice réel ou paiement réel ne doit être ajouté pendant cette étape. La PR #7 reste ouverte et conserve le travail P3.5 ; les validations qui exigent Scaleway ne sont pas extrapolées.

PILOT-001 réel n'est pas créé. La cible commerciale est une professionnelle locale dont l'activité fonctionne sur rendez-vous récurrents, avec priorité beauté/ongles/esthétique. L'architecture peut rester réutilisable, mais le discours commercial doit rester spécialisé.

## État vérifié

| Source | Ce qui existe réellement | Conséquence commerciale |
|---|---|---|
| P1 | Moteur métier séparé, règles de consentement/STOP, idempotence, attribution, composition démo/pilote | Base crédible pour expliquer le contrôle et les chiffres honnêtes |
| P2 | API NOVIA + PostgreSQL 16 + Shadow Mode persistant, rôle applicatif et RLS préparés | Socle pilote réel préparé, mais pas hébergé dans le cloud |
| P3 | Onboarding BusinessProfile, statuts UNKNOWN/ESTIMATED/VERIFIED, readiness, templates/FAQ, saisie manuelle, import CSV preview/dédoublonnage, feedback et métriques shadow | Bon socle de préparation, encore trop interne dans son vocabulaire pour une vente |
| Démo | Réinitialisation déterministe, mode présentation, espace cliente et cockpit Pro ; parcours métier et KPI 295/35/80/245 conservés | Déjà présentable techniquement, mais il manque une narration commerciale unique et des écrans avant/après |
| PR #7 | Branche `pilot/p3.5-scaleway-qualification`, tête `f97ab94`, PR brouillon ouverte ; CI vérifiée : 283 tests, PostgreSQL 16, builds, audit et image non-root | Preuve de sérieux technique à garder en coulisses, pas à mettre au centre du rendez-vous |
| P3.5 | Projet Scaleway créé mais aucune ressource payante ; sauvegarde/restauration cloud, TLS cloud, domaine, scheduler cloud et Safari HTTPS restent non vérifiés | À annoncer comme préparation en attente, jamais comme déploiement opérationnel |

## Gap analysis par domaine

### 1. Positionnement et langage — NEEDS POLISH

Le produit contient les briques qui permettent de dire : « NOVIA aide une professionnelle à récupérer les rendez-vous perdus, repérer les clientes à suivre et garder la main sur chaque action. » Ce message n'est pas encore formulé comme la promesse principale dans l'interface.

La différence avec un agenda, Planity et un CRM est implicite dans le code mais pas lisible immédiatement :

- l'agenda enregistre les rendez-vous ; NOVIA surveille les occasions de les sauver et les suites à donner ;
- Planity peut rester l'agenda de référence ; NOVIA ne prétend pas le remplacer ni connaître ses disponibilités sans intégration ;
- un CRM stocke des contacts ; NOVIA relie une situation concrète, une règle, une action proposée, un consentement et une attribution ;
- la valeur financière est montrée en potentiel, réservé et confirmé, jamais comme un revenu garanti.

À clarifier dans un discours court : clientèle visée, pertes invisibles, actions assistées, contrôle humain, limites actuelles.

### 2. Offre commerciale — MISSING

Le code contient des fonctions, mais pas encore une offre achetable en une phrase. Il manque un support qui sépare explicitement :

- le socle NOVIA proposé au professionnel : suivi de journée, récupération d'annulations et d'absences, remplissage de créneaux, suivi des clientes, contrôle humain et indicateurs attribuables ;
- ce qui est inclus dans la préparation et la configuration ;
- les options futures, dont Voice ;
- ce qui est simulé dans la démo ;
- ce qui nécessitera une intégration réelle plus tard ;
- abonnement mensuel et éventuels frais de mise en place, sans fixer de prix dans le produit.

Une professionnelle doit pouvoir répondre à « Qu'est-ce que j'achète ? » sans entendre parler de providers, engine, API ou Scaleway.

### 3. Parcours de vente — NEEDS POLISH

`DEMO-SCRIPT.md` propose déjà un parcours de 5 à 7 minutes et couvre cliente, pro, absence, SmartFill, conversation, Voice et revenu. Il reste trop proche d'un inventaire d'écrans et certaines formulations au présent peuvent être entendues comme des fonctions de production.

Le parcours à vendre doit raconter une seule histoire : rendez-vous perdu → opportunité détectée → action proposée → intervention de la professionnelle → rendez-vous sauvé → attribution honnête. Les autres scénarios deviennent des branches secondaires accessibles sur question.

### 4. Expérience NOVIA Pro — NEEDS POLISH

Les pages existent : Accueil, Agenda, Clientes, Messages, NOVIA, Revenus, Voice et Réglages. Le cockpit répond déjà partiellement à « aujourd'hui », « attention », « créneau libéré » et « attribution observée ».

Les termes `SmartFill`, `Shadow`, `NOVIA Voice`, `workflow`, « run », « provider » ou « attribution » peuvent rester dans les détails internes, mais ne doivent pas être nécessaires pour comprendre la page. Les libellés de vente doivent utiliser « créneau à remplir », « suivi en cours », « décision à valider », « montant potentiel », « réservé » et « confirmé ».

### 5. Dashboard — NEEDS POLISH

Le dashboard actuel affiche CA observé, réservé, confirmé, potentiel à récupérer, attribution observée, créneaux libérés, actions nécessaires, messages à traiter, agenda et activité NOVIA. Les KPI sont correctement séparés et accompagnés d'une explication.

Il manque une hiérarchie commerciale plus directe :

1. ce qui mérite l'attention maintenant ;
2. ce qui risque de rester vide ;
3. ce que NOVIA propose ;
4. ce que la professionnelle doit valider ;
5. ce qui a été récupéré ou reste seulement potentiel.

### 6. SALES DEMO MODE — NEEDS POLISH

La démo est locale, resettable, sans réseau externe, fictive et déterministe. Le bandeau DÉMO et le mode présentation existent ; les contrôles de simulation sont isolés dans `src/demo`.

Il manque un mode commercial explicite avec :

- un point d'entrée « Présenter NOVIA » ;
- un scénario principal guidé ;
- des scénarios secondaires nommés ;
- un avant/après visible ;
- un rappel persistant « simulation, aucun message envoyé » ;
- un retour rapide au départ entre deux prospects.

### 7. Scénarios commerciaux — MIXTE

| Scénario demandé | État actuel | Classement |
|---|---|---|
| Nouvelle cliente / réservation | Parcours cliente et réservation démo | READY pour démo |
| Rendez-vous à venir | Agenda et cockpit | READY pour démo |
| Annulation / créneau libéré | Opportunité et parcours SmartFill | READY pour démo |
| Récupération du créneau | Funnel fictif, attribution réservé | READY pour démo, simulation clairement marquée |
| Absence / récupération | Statut, suivi et réaction | READY pour démo |
| Cliente satisfaite | Trace de satisfaction dans la timeline | NEEDS POLISH : aucune scène commerciale autonome |
| Avis Google honnête | Réglage `reviews` présent mais marqué bientôt ; aucun flux de démo | MISSING dans la démo ; production future/connexion réelle hors périmètre |
| Parrainage | Type d'attribution et données seed présentes, pas de parcours UI | MISSING dans la démo ; production future |
| Cliente inactive / réactivation | Types et attribution existent, remplissages dus existent ; pas de parcours de vente explicite | NEEDS POLISH puis petit scénario démo |
| Human Takeover | Messages, fiche cliente et reprise/rendu de main | READY, vocabulaire à simplifier |
| STOP / consentement | Règles et tests robustes, états visibles sur fiche/funnel | READY techniquement ; rendre le garde-fou plus pédagogique |
| Paiement déclaré | Bouton de déclaration, preuve fictive et niveaux confirmé | READY pour démo, préciser « déclaré par la pro ; NOVIA n'encaisse rien » |
| Attribution du revenu | Potentiel / réservé / confirmé, sources et anti-double-comptage | READY techniquement ; présentation à raccourcir |
| Voice | Appels fictifs et réservation simulée | READY pour démo avec badge SIMULATION / OPTION ; production bloquée par intégration |

### 8. Avant / après — MISSING

Les états existent dans le moteur, mais aucun écran de vente ne les compare directement. Il faut un support léger montrant au moins : annulation perdue / créneau proposé, cliente inactive / suivi identifié, satisfaction sans suite / action future, appels manqués / option Voice simulée.

Ce support peut être une vue dans la démo ou deux cartes dans le scénario commercial. Il ne doit pas introduire de résultat réel inventé.

### 9. Valeur financière — READY avec cadrage

Les règles de calcul et les tests conservent les trois niveaux : potentiel, réservé, confirmé. Le code évite le double comptage et distingue les rendez-vous attribués à NOVIA.

Pour une vente, il faut seulement rendre la lecture plus simple : « occasion détectée », « réservation obtenue », « paiement déclaré/confirmé ». Aucun pourcentage de gain, chiffre mensuel garanti ou causalité certaine ne doit être inventé à partir de la démo.

### 10. Onboarding — NEEDS POLISH

P3 fournit dix sections BusinessProfile, brouillons, provenance, UNKNOWN/ESTIMATED/VERIFIED, readiness, templates, FAQ, saisie manuelle et import CSV prévisualisé/dédoublonné. C'est une base solide de configuration.

Le parcours ressemble encore à une checklist de qualification. Pour un prospect, le même contenu doit devenir « On configure votre activité » avec quatre familles compréhensibles : activité, rendez-vous, clientes et règles de NOVIA. Les statuts internes peuvent être conservés derrière une explication simple : « à confirmer », « estimation de départ », « vérifié avec vous ».

### 11. Contrôle humain — READY avec polissage

Reprendre une conversation, mettre NOVIA en pause, déclarer une présence/absence, garder un créneau libre et contrôler les règles existent. C'est un argument central à montrer tôt, avec un vocabulaire rassurant : « vous validez ce qui part ; vous pouvez arrêter NOVIA à tout moment ».

### 12. Booking / Planity — BLOCKED BY REAL INTEGRATION

Le contrat de calendrier et le scénario A sont préparés, mais aucune connexion Planity n'existe. La présentation peut dire que NOVIA s'organise autour de l'agenda existant et utiliser la saisie manuelle/observation ; elle ne peut pas promettre disponibilités temps réel, synchronisation ou remplacement de Planity.

### 13. Voice — BLOCKED BY REAL INTEGRATION pour la production

La simulation est exploitable commercialement comme option future. La téléphonie réelle, la reconnaissance et la réservation réelle restent hors périmètre. Le badge doit être visible avant toute scène Voice.

### 14. Support de présentation — MISSING

Il manque un support intégré ou un document court « NOVIA en 10 minutes » comprenant promesse, situations, preuve de contrôle, limites honnêtes, offre et prochaine étape. Ce support n'a pas besoin d'être un site marketing complet.

### 15. Prix — READY architecturally, MISSING commercially

Le produit ne fixe pas de tarif arbitraire, ce qui est correct. Il manque une structure de proposition : abonnement de base, éventuels frais de mise en place, options séparées et coûts de communication lorsqu'ils existeront. Les montants doivent être décidés séparément et rester hors du code tant que non validés.

## Ce qui est déjà vendable et ce qui ne l'est pas encore

### READY

- montrer le problème des annulations et absences ;
- montrer le créneau libéré et la proposition de remplissage ;
- montrer l'intervention humaine et la reprise de conversation ;
- expliquer les garde-fous STOP/consentement ;
- montrer les niveaux potentiel / réservé / confirmé ;
- montrer une démonstration locale fictive et resettable ;
- expliquer honnêtement que les intégrations et envois réels ne sont pas actifs.

### NEEDS POLISH avant rendez-vous commercial

- promesse et différenciation en langage métier ;
- dashboard centré sur les décisions ;
- SALES DEMO MODE avec scénario principal et branches ;
- onboarding présenté comme configuration accompagnée ;
- badges et formulations uniformes pour simulation, shadow, déclaré et confirmé ;
- réactivation, satisfaction et contrôle humain dans une histoire commerciale courte.

### MISSING mais limité au support de vente

- offre achetable en une phrase ;
- vue avant/après ;
- mini support « NOVIA en 10 minutes » ;
- scène de démo pour avis/parrainage, sans prétendre à un envoi réel.

### FUTURE / NOT REQUIRED TO SELL

- déploiement Scaleway ;
- domaine, passkeys définitives et QA physique ;
- synchronisation Planity ;
- SMS, Voice et paiement réels ;
- GHL et campagnes marketing ;
- restauration managée et qualification de reprise cloud.

### BLOCKED BY REAL INTEGRATION

- toute disponibilité Planity en temps réel ;
- envoi de messages ou demandes d'avis ;
- téléphonie réelle ;
- encaissement ou preuve de paiement issue d'un prestataire ;
- métriques de résultats réels d'une professionnelle.

## Plus petit plan recommandé

Le plan proposé comporte quatre lots indépendants. Aucun n'est lancé automatiquement par cet audit.

### Lot A — Message et offre commerciale

Livrer une page/support court : problème, cible, différence, inclus, options, limites, fonctionnement de la configuration et structure tarifaire sans montant arbitraire. Réécrire les textes visibles nécessaires, sans toucher au moteur.

### Lot B — SALES DEMO MODE

Ajouter un lanceur de présentation et un scénario principal déterministe : annulation → opportunité → proposition → validation humaine → réservation → attribution. Ajouter des raccourcis vers absence, réactivation, Human Takeover, STOP et Voice simulée. Conserver reset et données fictives.

### Lot C — Dashboard et preuve de valeur

Réordonner les informations du cockpit autour de « à faire maintenant », « risque de perte », « NOVIA propose » et « résultat observé ». Ajouter une vue avant/après et uniformiser les badges. Garder les montants honnêtes et les avertissements de simulation.

### Lot D — Onboarding professionnel

Transformer la checklist P3 en parcours de configuration lisible, avec provenance et statuts conservés sous une forme compréhensible. Ne pas ajouter de Planity, SMS, Voice ou paiement réel.

## Recommandation

Commencer par **Lot A**, puis faire valider le message et l'offre avant de coder Lot B. C'est le plus petit investissement qui permet de vérifier que NOVIA est compris par une professionnelle inconnue. Après validation du discours, Lot B rend la démonstration autonome ; Lots C et D peuvent suivre si les premiers essais révèlent une incompréhension.

Le critère de sortie sera : en 10 à 15 minutes, une professionnelle comprend le problème traité, voit une situation de perte et sa récupération, sait ce qu'elle garde sous contrôle, distingue simulation et production, et peut répondre à « qu'est-ce que j'achète ? ». Aucun lot cloud ni aucune intégration payante n'est nécessaire pour atteindre ce seuil.

## Arrêt demandé

Cet audit ne lance aucun des lots A à D. Il ne modifie pas P3.5 en « PASS », ne simule aucune validation Scaleway et ne crée aucune donnée réelle. La prochaine étape nécessite la validation explicite du lot à engager.
