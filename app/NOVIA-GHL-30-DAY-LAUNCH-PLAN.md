# NOVIA — G0 — Plan d'installation et condition d'essai

Objectif : préparer tout ce qui est gratuit **avant** l'activation, puis utiliser le temps d'essai pour configurer et qualifier le sous-compte modèle, le snapshot et le cockpit. Le [site officiel](https://www.gohighlevel.com/pricing) affiche **14 jours standard**, pas 30. Le calendrier J15–J30 n'est applicable que si GHL confirme par écrit un essai 30 jours ou si une dépense ultérieure est autorisée. Aucune activation ni dépense en G0.

## A — Déjà préparé et réutilisable

Fiches [W01–W12](../docs/02_WORKFLOWS/), [Master Config](../docs/01_CORE/MASTER_CONFIG.md), [règles STOP](../docs/00_CONTEXT/NOVIA_RULES.md), [preuve de revenu](../docs/01_CORE/ATTRIBUTION_REVENUE.md), cockpit [C](NOVIA-LOT-C-REPORT.md), onboarding [D](NOVIA-LOT-D-REPORT.md), acquisition [E1](NOVIA-LOT-E1-REPORT.md), Recovery/SmartFill [E2](NOVIA-LOT-E2-REPORT.md), tests et étude Planity. Leur fonctionnement local ne prouve aucune configuration GHL.

## B — Gratuit avant activation

| Ordre | Travail | Effort indicatif, non mesuré | Critère de sortie |
|---|---|---|---|
| 1 | Valider le mapping canonique W01–W12 et choisir la première verticale/offre sans données fictives vendues | 0,5–1 jour | [Blueprint](NOVIA-GHL-WORKFLOW-BLUEPRINT.md) approuvé ; pas de conflit d'ID. |
| 2 | Définir autorité CRM/agenda/messages selon GHL, Planity ou autre ; dictionnaire des champs, tags, valeurs, pipeline, templates | 1–2 jours | [Sources de vérité](NOVIA-GHL-SOURCE-OF-TRUTH.md) et valeurs inconnues explicites. |
| 3 | Écrire les cas d'acceptation STOP, doublons, report, absence, prise en main, revenu, concurrence et pannes sur données synthétiques | 1–2 jours | Scénarios reproductibles et résultat attendu ; tests E2 réutilisés. |
| 4 | Définir passerelle, scopes minimaux, webhook, journal, frais et protocole de retour arrière | 1–2 jours | [Architecture](NOVIA-GHL-COCKPIT-ARCHITECTURE.md) et [coûts](NOVIA-GHL-COSTS.md) revus. |
| 5 | Vérifier plan donnant API cockpit, durée d'essai effective, modalités de création de sous-compte/snapshot, droits français et prix du numéro | Variable, dépend de GHL | Réponse/document officiel actuel ; décision d'activer séparée. |

## C — Nécessite un compte GHL actif

| Période si essai 14 j | Installation dépendante | Validation avant suite |
|---|---|---|
| J1–J2 | Créer sous-compte **modèle synthétique**, rôles, fuseau, identité factice signalée, calendrier et pipeline minimal | Deux rôles/locations séparés, aucun vrai contact, droits API constatés. |
| J3–J4 | Champs, valeurs, tags, formulaires/FAQ et modèles approuvés pour essais ; OAuth privé/scopes côté serveur | Lecture/écriture permise uniquement à la location de test. |
| J5–J7 | Configurer W01–W04 en **brouillon** dans GHL, tester stop on response, re-entry, report, STOP, statut inconnu, main humaine, doubles événements | Aucun message réel ; résultats test documentés. Si garde critique impossible, workflow non publié. |
| J8–J10 | Brancher cockpit NOVIA sur deux locations synthétiques via passerelle ; webhooks signés, état périmé, erreurs et conflits | Source/fraîcheur visibles ; zéro fuite inter-établissements ; aucun secret navigateur. |
| J11–J12 | Capturer snapshot sélectif du modèle ; charger dans un second sous-compte de test ; vérifier champs, workflows, calendriers, permissions et éléments exclus | Snapshot **réellement importé et testé**, pas simplement listé. [Guide officiel](https://help.gohighlevel.com/support/solutions/articles/48000982512-creating-new-snapshots). |
| J13–J14 | Rejouer démonstration et non-régression, coûts/usage, décision go/no-go | W01–W04 + cockpit compréhensible ; [critères](NOVIA-GHL-ROADMAP.md) ; arrêter l'essai si non autorisé à payer. |
| J15–J30 conditionnels | W12 ou AI/Voice/reputation seulement si utiles au périmètre commercial et si durée/financement confirmés | Tests/couts séparés. Ne pas retarder la première offre pour E3–E7. |

Les durées sont des **estimations de planification**, pas des mesures. Un compte actif et des permissions suffisantes sont nécessaires. La création de workflow via API n'est pas le chemin critique : elle est [limitée à des sous-comptes sélectionnés](https://marketplace.gohighlevel.com/docs/ghl/workflows/create-workflow/index.html). L'ordre exact peut changer après constat du plan et de l'essai.

## Décision de fin d'essai

Avant toute facturation : vérifier facture prévisionnelle et droit API, essai restant, tests des gardes, snapshot rechargé, cockpit mobile et coûts d'usage. Si l'un manque, ne pas annoncer LIVE READY ni laisser une automatisation de contact active. Le [rapport G0](NOVIA-LOT-G0-REPORT.md) s'arrête avant G1.
