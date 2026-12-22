# E1 — registre des preuves locales

22 décembre 2026. Branche `sales/lot-e1-acquisition-conversion`, base D exacte `fd1d17a158598bf6c705439ac62d56e420c8edc9`, **code fonctionnel qualifié `e09b0837d948700061bfdaf0ff74067c198de693`**. Les commits suivants ne doivent ajouter que documentation et preuves : vérification du diff fonctionnel avant livraison. [PR #12](https://github.com/delkertz13-web/novia-growth-os/pull/12) en brouillon, cible D ; aucune fusion. Budget 0 €.

Rapport : [NOVIA-LOT-E1-REPORT](../../NOVIA-LOT-E1-REPORT.md). [Matrice de couverture](../../NOVIA-LOT-E1-COVERAGE.md). [Contrat avant codage](../../NOVIA-LOT-E1-AUDIT.md). [E2 proposé, non démarré](../../NOVIA-LOT-E2-SCOPE.md).

## Résultats finaux

| Contrôle | Preuve | Résultat |
|---|---|---|
| TypeScript application et serveur | [journal](qualification-confirmed/typecheck.log) | PASS |
| Build démo | [journal](qualification-confirmed/build-demo.log) | PASS |
| Build pilote | [journal](qualification-confirmed/build-pilot.log) | PASS |
| Build serveur | [journal](qualification-confirmed/build-server.log) | PASS |
| Suite complète PostgreSQL | [journal](qualification-confirmed/test-pilot.log) | **343/343**, 31 fichiers, aucun ignoré ; 316 antérieurs + 27 ajoutés |
| E1, six contextes avec vraie API/auth/PostgreSQL | [journal](qualification-confirmed/browser-e1.log), [captures et résultats](browser-qualified/) | **96/96**, six tests navigateur PASS |
| Rejeu D, six contextes avec vraie API/auth/PostgreSQL | [journal](qualification-confirmed/browser-d.log), [captures et résultats](replay-d-qualified/) | **120/120**, six tests navigateur PASS |
| Démonstration historique, quatre contextes | [journal](qualification-confirmed/replay-historic.log), [résultats](replay-historic-qualified/browser-summary.json) | **80/80** |
| B.1 — sept étapes, STOP entrant, reset et Voice unique, cinq contextes | [journal](qualification-confirmed/replay-b1.log), [captures et résultats](replay-b1-qualified/) | **65/65** |
| C — cockpit, six contextes | [journal](qualification-confirmed/replay-c.log), [captures et résultats](replay-c-qualified/) | **72/72** |

Total navigateur ciblé : **433/433 contrôles**. [Registre des commandes](qualification-confirmed/results.json) et [synthèse calculée des JSON](qualification-confirmed/browser-summary.json). Les douze tests Vitest de navigateur E1/D sont **additionnels** aux 343 tests de la suite normale, pas inclus dans ce chiffre.

E1/D : Chrome et WebKit à **1440×1000**, **393×852**, **320×852**. C conserve sa matrice de six contextes, B.1 ses cinq contextes (dont WebKit320×740), et le rejeu historique ses quatre contextes desktop/mobile. Les dimensions exactes figurent dans les résultats JSON. Chrome **156.0.8078.80**, WebKit **26.0**, Playwright **1.58.2** ; versions consignées par contexte. Les profils mobiles utilisent les options tactiles des moteurs ; aucun iPhone physique ou Safari natif E1 n’a été testé. Les confirmations humaines de défilement C/D restent des preuves C/D, pas E1.

Les parcours vérifient les erreurs JS et bloquent les requêtes vers l’extérieur. Les replays démo ne font aucun appel à l’API ; E1/D emploient réellement l’API et PostgreSQL. Les fixtures d’authentification créent des invitations/sessions OWNER/PRO via le protocole de test existant, sans compte utilisateur réel ; cookies et clés ne sont pas conservés dans les preuves. Les avaries réseau injectées servent seulement à tester les reprises, sans simuler les réponses métier.

## Captures E1 principales

Douze captures par contexte, dont quatre cadrages du premier écran. Elles montrent les états réellement obtenus, sans montage :

**Publication et espace disque :** tous les journaux/résultats JSON, les huit captures ci-dessous et les premiers écrans de conversion des six contextes sont versionnés (14 images). Les 615 autres JPEG ont été déplacés, après autorisation du propriétaire, vers `/Volumes/FIOFIOLAS/NOVIA-archives/lot-e1-2026-12-22-e09b083-105203/preuves/`. Copie intégrale de 760 fichiers vérifiée avant déplacement, environ 96 Mo libérés, aucun cache Chrome touché. [Manifeste des fichiers et empreintes](external-archive.json). Des liens locaux conservent les chemins d’origine, mais nécessitent FIOFIOLAS connecté ; ils sont exclus de Git. Les listes `screenshots` des JSON décrivent toutes les captures réalisées, pas uniquement celles publiées. Le code et les preuves principales fonctionnent sans ce disque.

- [File vide desktop](browser-qualified/chrome-desktop/01-file-vide-premier-ecran.jpg).
- [Demande reçue](browser-qualified/chrome-desktop/02-demande-recue.jpg).
- [Qualification desktop](browser-qualified/chrome-desktop/03-qualification-premier-ecran.jpg).
- [Proposition et contrôle humain, WebKit320](browser-qualified/webkit-narrow/04-proposition.jpg).
- [Reprise après rechargement](browser-qualified/webkit-mobile/05-reprise.jpg).
- [Conversion](browser-qualified/chrome-desktop/06-conversion.jpg).
- [Métriques de cohorte](browser-qualified/chrome-desktop/07-cohorte.jpg).
- [Clôture sans réservation locale](browser-qualified/webkit-mobile/08-cloture.jpg).

Inspection visuelle réalisée sur qualification desktop, proposition WebKit320, file/métriques desktop et mobile. Pas de débordement horizontal constaté ; les boutons se replient à 320 px. Les longues fiches nécessitent un défilement vertical. Contrôles clavier/focus ciblés, sans prétendre à un audit complet WCAG/VoiceOver. Une barre fixe peut apparaître au milieu d’une capture pleine page, à la position où le navigateur l’a composée ; les cadrages du premier écran permettent de vérifier son affichage courant.

## Reproduction

Utiliser les installations déjà présentes : **Node24.20.0**, **PostgreSQL16.16**, Playwright global. Le Node25 par défaut ne démarre pas (`libsimdjson` absente). Depuis `app/`, utiliser le PATH suivant ; ne pas installer de service ni effacer de données pour reproduire.

```sh
export PATH=/opt/homebrew/opt/node@24/bin:/usr/bin:/bin:/usr/sbin:/sbin
npm run typecheck
npm run build
npm run build:pilot
npm run build:server
npm run test:pilot -- --maxWorkers=1 --no-file-parallelism
```

La mémoire partagée PostgreSQL de macOS et le lancement des navigateurs nécessitent une exécution locale autorisée. `NOVIA_REQUIRE_PG=1` est imposé par `test:pilot` : une base indisponible fait échouer la suite, jamais une réussite par tests ignorés. Un modèle migré et des bases temporaires par fichier sont créés et fermés par le banc de tests. Les bases utilisateur ne sont pas touchées.

Pour E1 et D, lancer **successivement**, avec un nouveau dossier de sortie à chaque rejeu :

```sh
NOVIA_REQUIRE_PG=1 TZ=Europe/Paris NOVIA_E1_QA_OUTPUT=/private/tmp/novia-e1-nouveau-rejeu node node_modules/vitest/vitest.mjs run -c vite.e1-qa.config.ts
NOVIA_REQUIRE_PG=1 TZ=Europe/Paris NOVIA_D_QA_OUTPUT=/private/tmp/novia-d-rejeu-depuis-e1 node node_modules/vitest/vitest.mjs run -c vite.qa.config.ts
```

Ces configurations additionnelles ne remplacent ni n’excluent la suite normale. Pour les replays démo, servir le build démo courant sur `http://127.0.0.1:4173`, puis lancer séparément les scripts `qualify-lot-b.cjs`, `qualify-lot-b1.cjs`, `qualify-lot-c.cjs` avec `NOVIA_PLAYWRIGHT_PACKAGE=/opt/homebrew/lib/node_modules/playwright`, `NOVIA_QA_JPEG=1` et un **nouveau** `NOVIA_QA_OUTPUT` par script. Ne pas écraser les preuves B/C/D ou celles d’E1.

## Incidents conservés et résolution

- Le premier lancement parallèle de la suite complète a échoué faute d’espace disque (`No space left on device`). La séquence à 342 tests passe, puis le rejeu à 343 tests manque à nouveau de place après ajout des captures. Résolution finale : exécution séquentielle, PostgreSQL16 jetable avec segments WAL de 1 Mio, `min_wal_size=2MB` et `max_wal_size=16MB`. Aucun test/assertion supprimé ou remplacé par un mock, aucune modification des rôles/RLS ni de l’application. Environ 250 Mio libres hors base temporaire avant qualification ; le disque reste contraint. Captures JPEG et journaux texte, navigateurs successifs, aucune suppression de cache/projet/base/preuve/fichier personnel.
- Deux premières tentatives navigateur E1 ont révélé des sélecteurs de champs dont le nom accessible incluait les valeurs. Des libellés accessibles explicites ont corrigé ces champs. `browser-attempt1/` et `browser-attempt2/` conservent leurs captures d’échec ; `browser-attempt3/` ne qualifie que Chrome desktop ; `browser-attempt4/` est une matrice intermédiaire réussie. La première qualification complète `qualification/`, `browser-final/` et `replay-*/` concernait `b6985b4`. Après le contrôle supplémentaire du dernier accord marketing, le premier rejeu `qualification-final/` échoue faute de disque ; ses journaux restent conservés. Toute la qualification est ensuite rejouée avec les WAL temporaires réduits : **`qualification-confirmed/`, `browser-qualified/` et `replay-*-qualified/` qualifient la tête fonctionnelle finale.**
- Les tests ont permis de corriger les contrats additifs des anciens états, une fixture de pause horaire non vérifiée, une relecture manquante dans un test et la route d’approbation W01. Les journaux intermédiaires sont archivés dans `intermediate/` ; leur résultat ne remplace jamais le résultat final.
- Avertissements Vite de chargement natif/configuration et avertissements expérimentaux Node déjà présents : non bloquants ; aucune suppression d’avertissement ou assertion pour obtenir PASS.

### Base temporaire compacte utilisée pour la qualification finale

Le banc accepte déjà `NOVIA_TEST_PG_URL` : aucune modification des tests n’est nécessaire. Créer un dossier **neuf** sous `/private/tmp`, y initialiser une base exclusivement jetable avec les outils PostgreSQL16 déjà installés :

```sh
/opt/homebrew/opt/postgresql@16/bin/initdb -D "$NOVIA_E1_TMP/data" -A trust -U postgres --no-sync -E UTF8 --wal-segsize=1
/opt/homebrew/opt/postgresql@16/bin/pg_ctl -D "$NOVIA_E1_TMP/data" -l "$NOVIA_E1_TMP/server.log" -o "-p $NOVIA_E1_PORT -k $NOVIA_E1_TMP -c listen_addresses=127.0.0.1 -c fsync=off -c min_wal_size=2MB -c max_wal_size=16MB" -w start
```

`NOVIA_E1_TMP` doit être le nouveau dossier de test et `NOVIA_E1_PORT` un port local libre. Fournir l’URL de ce seul serveur via `NOVIA_TEST_PG_URL` aux commandes précédentes. Arrêter ensuite ce serveur jetable et laisser le banc nettoyer ses seules bases de test. L’initialisation `trust` sur boucle locale et `fsync=off` reprennent le principe du banc éphémère existant ; aucun réglage de sécurité d’une application ou d’une base utilisateur n’a été changé. [Journal d’initialisation final](qualification-confirmed/postgres-environment.log). Les réglages WAL portent seulement sur l’espace de ce cluster temporaire ; aucun test de coupure électrique ou de durabilité de production n’est revendiqué.

## Conservation Git

A `17ded03`, B `e854489`, C `27b27d1`, D `fd1d17a`, Planity `67a0e39` et P3.5 `c467e68` conservés localement et à distance. PR8/9/10/11 toujours ouvertes en brouillon et non fusionnées lors de la vérification E1. Les branches existantes n’ont pas été réécrites. E1 est publié séparément et cible D. Publication finale consignée dans le rapport ; STOP avant E2, toute fusion et toute dépense.
