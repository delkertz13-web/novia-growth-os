# Preuves de qualification du Lot B

> Archive du 18 décembre 2026. La qualification B.1 courante et ses tests sur le nouveau code sont dans [../lot-b1/README.md](../lot-b1/README.md). La baseline 280/280 ci-dessous ne valide pas B.1. Les anciennes preuves sont conservées.

Qualification locale du 18 décembre 2026. Aucune donnée cliente réelle. Les captures montrent le salon fictif NOVIA Nails et des scénarios synthétiques ; aucun compte externe n'est connecté.

## Résultats automatisés

- `baseline-full-results.json` / `baseline-full.log` : 280/280 tests, 22 fichiers, aucun ignoré, PostgreSQL 16.16 réellement démarré, avant les deux correctifs UI de qualification.
- `tests.log` : relance complète après correctifs interrompue fonctionnellement par le disque plein (PostgreSQL « No space left on device »), avec échecs et tests non exécutés ; ce résultat n'est pas vert.
- `tests-serial.log` / `unit-integration-results.json` : seconde tentative complète en série, même insuffisance d'espace ; aucune assertion retirée.
- `unit-final.log` / `unit-final-results.json` : vérification distincte des tests unitaires après correctifs ; ne remplace pas l'intégration PostgreSQL complète.
- `typecheck.log`, `build-demo.log`, `build-pilot.log`, `build-server.log` : TypeScript et builds finaux.
- `browser-summary.json` et les quatre `*-results.json` : 20 contrôles par configuration, Chrome desktop/mobile et WebKit desktop/mobile, avec versions, dimensions, erreurs et requêtes.

## Captures

Les préfixes `chrome-desktop`, `chrome-mobile`, `webkit-desktop`, `webkit-mobile` indiquent la configuration. Les écrans principaux sont : `dashboard`, `sales-panel`, `presentation`, `home`, `booking`, `recovery`, `smartfill`, `human-control`, `voice`, `revenue`, `settings`. Les captures pleine page incluent les éléments fixes à leur position au moment de la capture ; elles ne représentent pas une unique hauteur d'écran.

Les captures `iphone16-safari-*` proviennent de l'application Simulator, iPhone 16, iOS 26.2 : cockpit, commandes, reset, SmartFill et revenus. `revenue-before-fix` documente l'avertissement tronqué ; `revenue-after-fix` prouve son retour à la ligne. Ce contrôle natif est un contrôle ciblé, pas l'intégralité des 20 contrôles automatisés. Safari desktop natif n'a pas été qualifié ; WebKit desktop l'a été.

## Reproduction gratuite

Node 24.20.0 et PostgreSQL 16.16 sont déjà installés. Utiliser un PATH local commençant par `/opt/homebrew/opt/node@24/bin` : le Node 25 global référence une bibliothèque `libsimdjson.30.dylib` absente de son chemin de chargement. Aucune modification globale du système n'a été effectuée.

Depuis `app/`, avec suffisamment d'espace disque et l'autorisation d'exécuter PostgreSQL localement :

```sh
npm run typecheck
npm run build
npm run build:pilot
npm run build:server
npm run test:pilot -- --reporter=default --reporter=json --outputFile=qa/lot-b/unit-integration-results.json
```

L'exécution en série (`--maxWorkers=1 --no-file-parallelism`) réduit la concurrence sans changer les assertions, mais n'a pas suffi sur le disque presque plein. Prévoir une marge d'espace avant une nouvelle qualification ; ne pas supprimer de données personnelles pour ce script.

Pour les navigateurs, lancer le build démo en preview sur `http://127.0.0.1:4173`, puis `node scripts/qualify-lot-b.cjs`. Le script utilise une installation Playwright existante via `NOVIA_PLAYWRIGHT_PACKAGE` ; ici `/opt/homebrew/lib/node_modules/playwright`, version 1.58.2, correspondant au WebKit installé (26.0). La version temporaire 1.66.0 ne correspondait pas au cache WebKit et a été écartée. Aucun téléchargement ni dépendance applicative ajouté. Les contextes automatisés interdisent toute requête hors localhost et vérifient qu'aucune n'a été tentée.

Le script ne modifie que les données fictives dans ses contextes de navigateur éphémères et ses fichiers de preuve. Il n'appelle aucun backend NOVIA pour la démo, ni Google, Planity, GHL ou Scaleway.
