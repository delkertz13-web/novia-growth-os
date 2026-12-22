# E2 — registre des preuves locales

22 décembre 2026. Branche `sales/lot-e2-recovery-smartfill`, base E1 exacte `92caf06cebebc87baf90bfa181ba7e3fef149d4a`. Données exclusivement synthétiques ; budget 0 €. [Rapport](../../NOVIA-LOT-E2-REPORT.md), [matrice](../../NOVIA-LOT-E2-COVERAGE.md), [audit préalable](../../NOVIA-LOT-E2-AUDIT.md).

| Contrôle sur la tête E2 | Résultat et preuve |
|---|---|
| TypeScript application et serveur | [journal](qualification/typecheck-final.log) — PASS |
| Build démo | [journal](qualification/build-demo-final.log) — PASS |
| Build pilote | [journal](qualification/build-pilot-final.log) — PASS |
| Build serveur | [journal](qualification/build-server-final.log) — PASS |
| Suite complète PostgreSQL16 | [journal](qualification/test-pilot-final.log) — **354/354**, 33 fichiers, aucun ignoré |
| E2, API/auth/PG réels | [journal](qualification/browser-final.log), [résultats et captures](browser-final/) — 6 contextes, **42 contrôles** |
| Démo historique | [journal](qualification/replay-historic.log), [résultats/captures](replay-historic/) — 4 contextes, **80 contrôles** |
| B.1 | [journal](qualification/replay-b1.log), [résultats](replay-b1/) — 5 contextes, **65 contrôles** |
| C | [journal](qualification/replay-c.log), [résultats](replay-c/) — 6 contextes, **72 contrôles** |
| D | [journal](qualification/replay-d.log), [résultats](replay-d/) — 6 contextes, **120 contrôles** |
| E1 | [journal](qualification/replay-e1.log), [résultats](replay-e1/) — 6 contextes, **96 contrôles** |

Total navigateur ciblé : **475 contrôles réussis**. Les replays D/E1 sont des bancs supplémentaires, distincts des 354 tests de la suite normale. Les contextes E2, C, D et E1 couvrent Chrome/WebKit à 1440, 393 et 320 px ; B.1 garde ses cinq contextes historiques. Safari natif iPhone n’est pas revendiqué pour E2. Les scripts bloquent les requêtes externes et vérifient les erreurs JavaScript ; ils n’effectuent aucun contact client réel. L’inspection visuelle de [l’accueil E2 desktop](browser-final/chrome-desktop/01-accueil.jpg) et de [l’accueil E2 WebKit 320 px](browser-final/webkit-narrow/01-accueil.jpg) confirme la lisibilité et l’absence de débordement horizontal constatée par les contrôles. Les pages longues demandent un défilement vertical ; l’accessibilité complète avec lecteur d’écran reste à qualifier.

## Captures et archive

Les captures et résultats E2 ainsi que le rejeu historique sont dans ce dossier. Après accord de l’utilisateur, les **nouvelles** captures volumineuses des replays B.1/C/D/E1 ont été écrites directement dans `/Volumes/FIOFIOLAS/NOVIA-archives/lot-e2-2026-12-22/replays/` ; les résultats JSON et journaux des passages qualifiés ont été copiés ici. Aucun ancien fichier de preuve n’a été déplacé. [Manifeste](external-archive.json) : chemin relatif, taille et SHA-256 de chaque fichier externe, y compris les premières tentatives échouées. Les résultats qualifiés se trouvent respectivement dans `b1-retry/`, `c-retry/`, `d/` et `e1/` sur le disque. Les premiers échecs B.1/C provenaient d’un `ENOSPC` macOS au lancement de Chrome ; les passages qualifiés ont ensuite réussi sans changement de code métier. L’essai initial PostgreSQL sur FIOFIOLAS directement a échoué car ce volume est MS-DOS ; son image APFS était trop lente pour le délai de test. Une base jetable en mémoire a finalement permis la qualification complète, sans nettoyage de cache ou de preuve.

Pour vérifier l’archive : lire le manifeste, recalculer SHA-256 sur les chemins sous `archiveRoot` et comparer les tailles. Le disque doit être connecté pour consulter les captures complètes des replays externes ; les preuves principales E2 et les résultats restent dans Git.

## Reproduction

Utiliser Node24.20.0, PostgreSQL16.16 et Playwright global déjà installés. Node25 installé par défaut ne démarre pas faute de `libsimdjson`. La base de test est strictement jetable ; `NOVIA_REQUIRE_PG=1` est imposé par `test:pilot`. L’essai qualifié a utilisé un volume APFS de 512 Mio en mémoire, PostgreSQL16 avec segments WAL de 1 Mio, `min_wal_size=2MB`, `max_wal_size=16MB`, `shared_buffers=4MB`, `fsync=off`, uniquement en local ; aucune base utilisateur ni réglage de production n’a été touché. Ce banc ne prouve pas la durabilité après coupure de courant.

Depuis `app/`, avec `PATH=/opt/homebrew/opt/node@24/bin:/usr/bin:/bin:/usr/sbin:/sbin` et `NOVIA_TEST_PG_URL` pointant sur une base temporaire neuve : `npm run typecheck`, `npm run build`, `npm run build:pilot`, `npm run build:server`, puis `npm run test:pilot -- --maxWorkers=1 --no-file-parallelism`. Pour E2 : `NOVIA_E2_QA_OUTPUT` vers un dossier neuf et `node node_modules/vitest/vitest.mjs run -c vite.e2-qa.config.ts`. Pour D/E1 : `vite.qa.config.ts` et `vite.e1-qa.config.ts` avec leurs variables de sortie. Pour les replays démo, servir le build `dist` sur `127.0.0.1:4173` ; les scripts `qualify-lot-b.cjs`, `qualify-lot-b1.cjs`, `qualify-lot-c.cjs` prennent `NOVIA_QA_OUTPUT` et `NOVIA_QA_JPEG=1`. Créer un dossier de sortie neuf à chaque rejeu ; ne pas écraser une preuve précédente.
