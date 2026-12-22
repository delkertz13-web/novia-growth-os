# Preuves Lot D — 21 décembre 2026

PR [#11](https://github.com/delkertz13-web/novia-growth-os/pull/11), branche `sales/lot-d-onboarding`, base exacte `27b27d18092972ed16e56897b5c1efe219eb2ca5`. Code fonctionnel `f3f539d16ca8abf31170df3c9376884ebbb584b9`. Voir `../../NOVIA-LOT-D-REPORT.md` et la matrice des réglages. Budget engagé 0 €.

## Résultats de livraison

| Preuve | Résultat et contexte |
|---|---|
| [Qualification](qualification/results.json) | TypeScript + builds démo/pilote/serveur + tests obligatoires PostgreSQL, toutes sorties 0 ; commit enregistré dans le manifeste |
| [Suite complète](qualification/test-pilot.log) | 316/316, 29 fichiers, aucun ignoré ; Node24, vrai PostgreSQL16 temporaire |
| [Nouveau parcours D](browser-final-qualified/) | 20 contrôles ×6 = **120 PASS**, Chrome156.0.8078.80 et WebKit26.0, desktop1440×1000/mobile393×852/mobile320×852 |
| [Historique](replay-b/browser-summary.json) | **80 PASS**, quatre configurations Chrome/WebKit desktop/mobile |
| [B.1](replay-b1/browser-summary.json) | **65 PASS**, cinq configurations, dont WebKit320 ; sept étapes et reset réels |
| [C](replay-c/browser-summary.json) | **72 PASS**, six configurations, dont Chrome/WebKit320 ; cockpit, KPI, clavier et panneaux |
| [Requalification après complément natif](qualification-final-native/results.json) | Sur `9513c47` : TypeScript, trois builds, 316/316 tests et 337/337 contrôles PASS ; journaux dans le même dossier |

Total navigateur : **337/337**. Les six `results.json` du parcours D enregistrent versions, dimensions, contrôles et erreurs ; les six statuts sont PASS, zéro erreur JS et zéro tentative externe. Ce sont des contrôles ciblés, pas un audit d’accessibilité intégral. Les trois replays n’utilisent aucune API ; D emploie la vraie API et la base locale.

La première qualification complète est réalisée sur le code fonctionnel ci-dessus. Après le commit documentaire, une seconde qualification est exécutée sur la tête finale, avec journaux et manifeste conservés sous `/private/tmp/novia-lot-d-delivery-<SHA>/` et résultat/chemin exact référencés dans la PR. Les sources testées ne sont pas modifiées entre les deux ; ne pas assimiler une preuve ancienne B/C à la validation de D.

## Captures principales du nouveau parcours

Chaque contexte possède douze captures JPEG pleine page. Les barres fixes peuvent apparaître à leur position de viewport dans une capture pleine page ; les vérifications de largeur et de focus sont effectuées dans le navigateur, séparément.

| Écran | Preuve sélectionnée |
|---|---|
| Départ autonome, largeur320 | [Parcours](browser-final-qualified/chrome-narrow/01-parcours.jpg) |
| Identité et niveaux de preuve, 393 | [Établissement](browser-final-qualified/chrome-mobile/02-etablissement.jpg) |
| Prestations et retours distincts | [Prestations](browser-final-qualified/chrome-desktop/03-prestations.jpg) |
| Agenda externe et limites | [Agenda](browser-final-qualified/webkit-narrow/04-agenda.jpg) |
| Responsabilités effectives et futures | [Matrice](browser-final-qualified/chrome-desktop/05-responsabilites.jpg) |
| Huit domaines et états réels | [Domaines](browser-final-qualified/webkit-mobile/06-domaines.jpg) |
| Reputation A/B/C et référence datée | [Réputation](browser-final-qualified/chrome-mobile/07-reputation.jpg) |
| Import preview, aucune écriture à ce stade | [CSV](browser-final-qualified/webkit-narrow/08-import-preview.jpg) |
| Synthèse et informations manquantes | [Synthèse](browser-final-qualified/chrome-desktop/09-synthese.jpg) |
| Horaires et pauses | [Horaires](browser-final-qualified/webkit-narrow/10-horaires.jpg) |
| Préférences préparatoires séparées | [Communications](browser-final-qualified/chrome-mobile/11-communications.jpg) |
| Paramètres futurs du parrainage | [Parrainage](browser-final-qualified/webkit-mobile/12-parrainage.jpg) |

Captures desktop et mobiles inspectées visuellement, dont départ320, agenda320 WebKit et synthèse ; contrôles automatiques d’absence de débordement à chaque étape visitée. Les scénarios vérifient aussi les erreurs serveur, la protection des brouillons, Tab/Échap, le mode accompagné, la lecture PRO et le refus d’accès à l’autre établissement.

## Safari natif iPhone16 — parcours ciblé qualifié

Le blocage initial était le Mac verrouillé. Après la réponse « deverouill » du propriétaire, le parcours ciblé a été réalisé dans Safari du simulateur iPhone16/iOS26.2 : 31 captures et état final vérifié avec la vraie API/PostgreSQL. Voir [le journal détaillé et les limites](native-iphone16/README.md). Défilement au clavier vérifié ; le 22 décembre, le propriétaire confirme le glissement tactile : « Oui, le contenu défile ». [Confirmation humaine distincte](native-iphone16/owner-confirmation.md), sans prétendre automatiser ce geste. Aucun iPhone physique, audit VoiceOver complet ou création de passkey Apple/Safari déduit de ce contrôle. Les preuves C restent distinctes.

## Reproduction locale

Pré-requis déjà installés : Node24.20.0, PostgreSQL16.16 et Playwright1.58.2. Aucun paquet installé. Le Node25 par défaut est inutilisable : bibliothèque `libsimdjson` absente. La mémoire partagée PostgreSQL macOS exige l’exécution locale autorisée ; les tests restent obligatoires avec `NOVIA_REQUIRE_PG=1`.

Depuis `app/`, avec le PATH de Node24 :

```sh
npm run typecheck
npm run build
npm run build:pilot
npm run build:server
npm run test:pilot
NOVIA_REQUIRE_PG=1 TZ=Europe/Paris NOVIA_D_QA_OUTPUT=/private/tmp/novia-d-nouveau-rejeu node node_modules/vitest/vitest.mjs run -c vite.qa.config.ts
```

La configuration additionnelle `vite.qa.config.ts` ne remplace ni n’exclut la suite normale. Chaque contexte D crée un établissement synthétique neuf, une autre entreprise isolée, un serveur HTTP local et des sessions OWNER/PRO via l’invitation et le protocole WebAuthn de test existants. Cookies jamais écrits dans les preuves, jamais de compte réel. La base temporaire est détruite par le banc de tests. Les seuls remplacements réseau sont deux avaries explicitement injectées pour tester l’échec de sauvegarde/reprise, pas un mock d’API.

Pour les trois replays, servir le build démo sur `127.0.0.1:4173`, puis lancer successivement `scripts/qualify-lot-b.cjs`, `qualify-lot-b1.cjs`, `qualify-lot-c.cjs` avec `NOVIA_PLAYWRIGHT_PACKAGE` pointant sur l’installation locale et `NOVIA_QA_JPEG=1`. Toujours définir un **nouveau** `NOVIA_QA_OUTPUT` pour conserver les preuves antérieures. Aucun navigateur simultané ; vérifier le disque avant de lancer les bases.

## Historique des tentatives, sans réécriture des preuves

- `browser-attempt1` à `browser-attempt9` : diagnostics antérieurs. Réordonnancement JSONB provoquant un faux brouillon, libellés accessibles, bannière et listes natives WebKit trop larges corrigés. Certains contextes sont partiels ; ne pas additionner ces résultats à la livraison.
- `browser-final` : tentative échouée car le scénario testait un enregistrement après retour à la valeur déjà sauvegardée ; correction du scénario pour enregistrer d’abord le changement réel, sans affaiblir d’assertion.
- `browser-delivery` : 102/102 avant ajout des visites horaires/communications/parrainage/clavier.
- `browser-qualified` : Chrome passe, WebKit détecte la sortie du focus après Tab ; correction réelle du panneau partagé dans `src/ui/common.tsx`.
- **`browser-final-qualified` : seule matrice D de livraison, 120/120.** Ses sources sont celles du commit fonctionnel `f3f539d` ; les replays B.1/C vérifient également la correction partagée.
- Journaux intermédiaires dans `intermediate/` ; les deux premiers échecs P3 proviennent de fixtures qui n’avaient pas encore déclaré la responsabilité désormais requise. Fixtures complétées, assertions intégralement conservées.

Disque observé autour de 0,5 Gio disponible après libération des bases de test temporaires ; captures JPEG et journaux texte compacts, environ 66 Mio de preuves avec historique avant le commit documentaire. Aucune suppression de donnée utilisateur, projet, base, capture ou cache. L’autorisation ancienne de suppression du seul cache npm concernait B.1, pas D.
