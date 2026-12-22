# NOVIA — G0 — Inventaire de l'existant

Date de recherche : 22 décembre 2026. Base Git : 3f4db139b2d2b5ec6e93a0c1f58221c5737f633c (E2, PR #13). Branche documentaire : strategy/g0-ghl-first. Aucun compte GHL ou compte client n'a été ouvert.

## Préparations GHL retrouvées

| Source | Apport réutilisable | Correction G0 |
|---|---|---|
| [Architecture GHL historique](../docs/05_GHL/GHL_ARCHITECTURE.md) | CRM, calendrier, workflows, conversations, Voice, paiement et reporting pressentis ; cockpit NOVIA séparé | Document conceptuel ancien, sans vérification API ; G0 confirme les capacités par source officielle dans la [matrice](NOVIA-GHL-CAPABILITY-MATRIX.md). |
| [Intégration future](../docs/05_GHL/FUTURE_INTEGRATION.md) | Passage progressif des mocks, tests de doublon/retard/STOP | La durée d'essai de 30 jours était une intention, pas un droit vérifié. |
| [Mobile](../docs/05_GHL/GHL_MOBILE.md) | Liste des usages professionnels à couvrir | Décision G0 : cockpit NOVIA propriétaire, même si GHL fournit les données et le moteur. |
| [Master Config](../docs/01_CORE/MASTER_CONFIG.md), [modèle](../docs/01_CORE/DATA_MODEL.md) | Catalogue, paramètres inconnus, identifiants, provenance | À traduire en champs, valeurs et objets GHL après validation ; aucun schéma GHL créé. |
| [Attribution](../docs/01_CORE/ATTRIBUTION_REVENUE.md), [validation humaine](../docs/01_CORE/HUMAN_VALIDATION.md), [règles](../docs/00_CONTEXT/NOVIA_RULES.md) | Potentiel/réservé/confirmé, absence attestée, état actuel, STOP et reprise humaine | Règles à préserver au-dessus des automatismes natifs ; une réservation GHL n'est pas un encaissement. |
| [Sources et décisions](../docs/00_CONTEXT/SOURCES_AND_DECISIONS.md), [architecture](../docs/00_CONTEXT/NOVIA_ARCHITECTURE.md), [roadmap historique](../docs/00_CONTEXT/NOVIA_ROADMAP.md) | Chronologie et limites de reconstruction | Le pack du 3 novembre ne connaissait pas la formation ; la formation est retrouvée en G0. Ces documents ne décrivent pas l'état E2. |
| [W01–W12 historiques](../docs/02_WORKFLOWS/), [modules](../docs/03_MODULES/), [verticales](../docs/04_VERTICALS/) | W01–W04 détaillés ; W05–W12 fiches préparatoires ; concepts Booking, Voice, Conversation AI | Conserver les ID canoniques ; ne pas assimiler une fiche à un workflow configuré. |
| [Contrat des providers GHL](src/providers/ghl/README.md), [stubs](src/providers/ghl/index.ts) | Frontière technique et secrets côté serveur prévus | Le README envisage GHL comme moteur ; le code actuel le limite à un miroir CRM et transport. Aucun des deux ne constitue une connexion. Arbitrage GHL FIRST dans [architecture](NOVIA-GHL-COCKPIT-ARCHITECTURE.md). |

Une recherche de l'historique de **toutes les branches Git locales** n'a retrouvé que les trois documents docs/05_GHL et les deux fichiers app/src/providers/ghl nommés GHL. Les rapports A à E2, la roadmap Sales Ready, les contrats moteur et le rapport P3/P3.5 ajoutent des règles mais aucun connecteur GHL. [Rapport E1](NOVIA-LOT-E1-REPORT.md), [rapport E2](NOVIA-LOT-E2-REPORT.md), [matrice D](NOVIA-LOT-D-SETTINGS-MATRIX.md), [rapport P3](P3-PILOT-READINESS-REPORT.md). L'[étude Planity](https://github.com/delkertz13-web/novia-growth-os/blob/research/planity-feasibility/app/NOVIA-PLANITY-FEASIBILITY-STUDY.md) existe séparément au commit 67a0e39 et reste intacte.

## État du produit sur E2

| Bloc | Preuve actuelle | Statut G0 |
|---|---|---|
| Démo commerciale et reset | [B.1](NOVIA-LOT-B-REPORT.md), app/src/demo/sales, qa/lot-b1 | Démo synthétique testée, réutilisable pour vendre avec limites explicites. |
| Cockpit mobile | [C](NOVIA-LOT-C-REPORT.md), app/src/pro, app/src/pilot/ui | Interface propriétaire réelle, alimentée par mocks ou API NOVIA locale ; aucune donnée GHL. |
| Onboarding et responsabilités | [D](NOVIA-LOT-D-REPORT.md), app/src/config, app/src/pilot | Profil versionné, inconnues et choix d'agenda ; aucun sous-compte GHL. |
| Prospects W01 | [E1](NOVIA-LOT-E1-COVERAGE.md), app/src/engine/acquisition.ts | Moteur et PostgreSQL testés localement ; collecte/transports réels absents. |
| W02–W04, W12 | [E2](NOVIA-LOT-E2-COVERAGE.md), app/src/engine/growth.ts et orchestration.ts | Décisions locales persistantes, concurrence/STOP testés ; W12 ne contacte personne. |
| API, auth, RLS, audit | [P2](P2-PILOT-BACKEND-REPORT.md), app/server | Infrastructure locale NOVIA fonctionnelle ; le cloud et GHL ne sont pas qualifiés. |
| Planity | [Étude dédiée](https://github.com/delkertz13-web/novia-growth-os/blob/research/planity-feasibility/app/NOVIA-PLANITY-FEASIBILITY-STUDY.md) | Aucune synchronisation ni disponibilité temps réel. |

## Divergences à résoudre explicitement

1. Le [tableau commercial W01–W12](NOVIA-WORKFLOW-COVERAGE.md) a réaffecté W05 à présence, W06 à satisfaction, W07 à fidélisation, W08 à réactivation, W10 à parrainage et W11 à conversion. Cette numérotation **contredit** les fiches [canoniques](../docs/02_WORKFLOWS/) et la décision G0. Le [blueprint](NOVIA-GHL-WORKFLOW-BLUEPRINT.md) restaure W05 Satisfaction, W06 Conversion, W07 Onboarding, W08 Parrainage, W09 Réputation, W10 Réactivation, W11 Rétention, W12 SmartFill. Aucune ancienne fiche ni aucun identifiant code n'est modifié en G0.
2. app/src/core/appointmentStatus.ts cible W05 après Présente ; sur E2, W05 désigne un **état de transition** local, non une séquence de satisfaction complète. Le nom historique est conservé jusqu'à une migration versionnée ultérieure.
3. Le commentaire de app/src/engine/orchestration.ts dit encore « W12 à concevoir » alors que l'orchestration **locale** E2 existe. Le transport et l'acceptation entrante réelle restent absents. Correction de commentaire/code hors G0.
4. Le [README provider](src/providers/ghl/README.md) et le [stub](src/providers/ghl/index.ts) ont des intentions architecturales différentes. Aucun appel réseau n'est exécuté ; G1 devra choisir une seule source opérationnelle et une migration testée, sans faire tourner deux séquences actives.
5. La [roadmap Sales Ready](NOVIA-SALES-READY-ROADMAP.md) s'arrête textuellement avant E2. G0 la suspend pour E3–E7 ; les rapports E2 restent la source de statut local.

**Inventaire documentaire seulement.** Aucune suppression, activation GHL, fusion ou modification métier.
