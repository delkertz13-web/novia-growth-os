# NOVIA — Lot A report

Date : 17/12/2026. Branche : `sales/lot-a-commercial-readiness`. PR **#8**, brouillon. Base : `c5d4b1b` (P3 fusionné). Le Lot A est séparé de la PR #7 P3.5 ; aucun déploiement payant ni intégration réelle n'est engagé.

## 1. Incohérences historiques détectées

- Les anciens rapports décrivent surtout W01–W04 ; `WorkflowId` contient aussi W05, W06 et W12, mais W05/W06 sont commentés comme « à concevoir » et W12 comme « à concevoir ». Aucun contrat complet W07–W11 n'a été retrouvé.
- Des types et sources d'attribution existent pour `reactivation`, `referral` et `voice`, sans prouver un workflow de production complet. La matrice les classe donc partiellement ou manquants.
- La démo contient des clients, revenus, appels et paiements fictifs. Elle ne prouve aucun résultat réel, aucun appel réel ni aucun encaissement.
- Le dashboard sait distinguer potentiel, réservé et confirmé, mais certains libellés historiques (« gagné par NOVIA » ou « Voice ») nécessitent un contexte visible pour ne pas être compris comme une promesse de production.
- P3 fournit un onboarding riche, mais sa présentation actuelle ressemble davantage à une checklist opérationnelle qu'à une configuration accompagnée pour une professionnelle.
- P3.5 a préparé et vérifié la CI et le conteneur en environnement de test, mais Scaleway, domaine, TLS cloud, restauration managée et Safari HTTPS restent PENDING. Aucun statut cloud n'a été promu artificiellement.

## 2. Fonctionnalités réellement disponibles

La démo locale permet de montrer réservation fictive, agenda, absence, annulation, récupération, SmartFill simulé, fiche cliente, messages, reprise humaine, STOP/consentement, paiement déclaré fictif, attribution et Voice simulée. Le moteur et les tests couvrent solidement W02–W04, les gardes, l'idempotence, le temps, l'attribution et les blocages. La démo ne rend pas avis, parrainage, réactivation complète, SmartFill autonome ou Voice réelle opérationnels.

P3 permet de préparer un profil, conserver une provenance, distinguer inconnu/estimé/vérifié, afficher une readiness, gérer templates/FAQ, saisir manuellement et prévisualiser/dédoublonner un import CSV. Ce socle n'est pas encore une mise en service cloud.

## 3. Fonctionnalités manquantes ou bloquées

La conversion prospect complète, satisfaction, avis Google, parrainage et réactivation dédiée ne constituent pas encore des workflows complets. Planity n'est pas synchronisé. SMS, Voice réel, paiement réel et GHL ne sont pas connectés. L'offre commerciale, le scénario de vente et la vue avant/après manquaient comme supports structurés ; ils sont maintenant documentés dans les livrables du Lot A.

## 4. Positionnement recommandé

NOVIA est un service accompagné par un produit propriétaire pour les professionnelles beauté sur rendez-vous. Il aide à repérer les demandes et clientes qui risquent de se perdre, proposer les suites prévues par les règles de l'établissement et mesurer honnêtement potentiel, réservé et confirmé. Il complète l'organisation existante et ne prétend pas remplacer Planity sans intégration validée.

Les six piliers sont acquisition/conversion, récupération/remplissage, fidélisation, réactivation, réputation/parrainage et mesure attribuable. Voice reste une option complémentaire. Les six piliers décrivent la vision cible ; ils ne signifient pas que chaque workflow est déjà actif.

## 5. Offre proposée

Une offre principale par établissement : configuration accompagnée, cadrage des règles et textes, utilisation du cockpit, contrôle humain, suivi des opportunités et indicateurs. Abonnement mensuel et frais de mise en place sont proposés comme structure, sans montant définitif. Voice, canaux de communication et intégrations sont des options futures séparées.

## 6. Hypothèses économiques

Le modèle de travail conserve 149 € HT/mois et 290 € HT de mise en place comme hypothèses non validées. Deux scénarios de sensibilité, 99 € et 199 €, sont ajoutés. Le seuil de deux établissements ne couvre qu'indicativement les charges partielles retenues ; aucune rentabilité nette réelle n'est calculée. GHL, messages, téléphonie, infrastructure réelle, acquisition commerciale, support exceptionnel, administration et rémunération restent exclus ou inconnus.

## 7. Planity

L'offre reste pertinente sans synchronisation automatique si elle est présentée comme une aide autour de l'organisation existante : saisie ou import avec provenance, agenda de référence clairement choisi, absence de disponibilité inventée. Une saisie ponctuelle peut initialiser un contexte ou un petit test ; une mise à jour régulière est nécessaire lorsque les rendez-vous, annulations ou reports évoluent. Il faut avertir de la charge de saisie et du risque de double réservation ou de double communication. Toute autonomie exige une source fiable et toute lecture temps réel, réservation ou rappel Planity exige une intégration future qualifiée.

## 8. Décisions soumises à validation

- valider ou corriger la promesse et le périmètre de l'offre principale ;
- valider l'hypothèse d'abonnement et de mise en place, sans les considérer comme définitives ;
- décider si le Lot B doit commencer avec le scénario annulation → créneau récupéré ou un autre récit commercial ;
- choisir le niveau d'ambition de la première présentation avant d'engager les Lots C/D ;
- confirmer que W06/W08/W09/W10 restent des axes futurs jusqu'à leur spécification complète.

## 9. Périmètre exact recommandé pour le Lot B

Le Lot B doit uniquement ajouter un mode de présentation local : lanceur, scénario principal, raccourcis vers scénarios secondaires, vue avant/après, reset déterministe et avertissement simulation. Il ne doit pas ajouter de fournisseur, d'envoi, de données réelles, de synchronisation Planity, de tarification codée ou de workflow métier nouveau.

## 10. Arrêt

Le Lot A est arrêté ici. Aucun Lot B, E ou F n'est commencé automatiquement. P3.5 reste PENDING volontairement et aucune dépense n'est engagée.

## 11. Vérification finale

La PR #8 contient uniquement les six fichiers documentaires du Lot A : `NOVIA-COMMERCIAL-OFFER.md`, `NOVIA-BUSINESS-MODEL.md`, `NOVIA-SALES-PLAYBOOK.md`, `NOVIA-WORKFLOW-COVERAGE.md`, `NOVIA-SALES-READY-ROADMAP.md` et `NOVIA-LOT-A-REPORT.md`. Aucun fichier de code n'est modifié. Les limites ouvertes restent la validation du positionnement et des hypothèses tarifaires, la charge Planity manuelle, la spécification des workflows incomplets et la décision séparée d'engager le Lot B.
