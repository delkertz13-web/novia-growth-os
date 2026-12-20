# Preuves de livraison — Lot B.1

20 décembre 2026. Branche `sales/lot-b-sales-demo`, PR #9. Code fonctionnel enregistré en `cbfd9da`. Données entièrement synthétiques, aucune intégration externe. Les preuves du Lot B du 18 décembre sont conservées dans `../lot-b/` et ne valident pas B.1.

## Preuves faisant foi

| Preuve | Résultat / portée |
|---|---|
| `post-commit-results.json`, `post-commit-full.log` | 290/290 tests, 23 fichiers, aucun ignoré, PostgreSQL réel obligatoire ; exécuté après le commit fonctionnel B.1 |
| `typecheck.log` | TypeScript application et serveur |
| `build-demo.log`, `build-pilot.log`, `build-server.log` | Builds courants |
| `final/browser-summary.json`, `final/*-results.json`, `final-browser.log` | 65 contrôles B.1 : Chrome desktop/mobile, WebKit desktop/mobile/320 px, 13 par configuration |
| `history-final/browser-summary.json`, `history-final/*-results.json`, `history-final-browser.log` | 80 contrôles historiques rejoués, sans remplacer les preuves du 18 décembre |
| `disk-after.log` | Espace relevé après le nettoyage autorisé |

Les résultats indiquent les versions effectives des navigateurs. Chaque contexte vérifie zéro erreur JavaScript, zéro requête backend NOVIA et zéro tentative vers une destination extérieure. Le script bloque les requêtes hors localhost. Les nouveaux tests unitaires vérifient les événements et les états du moteur ; les contrôles navigateur vérifient les gestes et l'affichage.

## Captures finales du nouveau parcours

Les cinq préfixes sont `chrome-desktop`, `chrome-mobile`, `webkit-desktop`, `webkit-mobile`, `webkit-narrow`. Huit captures par configuration : `intro`, `before`, `after`, `absence-smartfill`, `stop-audit`, `revenue`, `voice`, `vision`, soit 40 captures de scènes finales.

- [Avant/après desktop](final/chrome-desktop-after.png)
- [STOP et audit mobile](final/webkit-mobile-stop-audit.png)
- [STOP sur 320 px](final/webkit-narrow-stop-audit.png)
- [Vision complète mobile](final/webkit-mobile-vision.png)
- [Niveaux financiers](final/chrome-desktop-revenue.png)

Les 44 captures historiques supplémentaires sont dans `history-final/`. Les images pleine page incluent les éléments fixes à leur position au moment de la capture. WebKit mobile est une émulation navigateur avec gestes tactiles ; aucune nouvelle qualification native Xcode/physique n'est déduite des preuves anciennes.

## Traces intermédiaires conservées

Les fichiers à la racine `chrome-*`, `webkit-*`, `browser.log`, `sales/`, `sales-final/`, `verified/`, `release/`, `history/` et `history-release/` correspondent à des essais précédents. Ils conservent notamment : collision du scénario initial correctement refusée par le moteur, référence financière de test mensuelle corrigée vers tout l'historique, retour de focus Safari, manque d'espace lors de lancements navigateur simultanés. Certains fichiers intermédiaires peuvent être incomplets à cause d'ENOSPC. **Ils ne constituent pas les résultats finaux** ; consulter uniquement les lignes faisant foi ci-dessus pour la livraison.

`full-results.json` (289 tests) et `final-results.json` (290) sont des exécutions antérieures au commit fonctionnel. `post-commit-results.json` est l'exécution retenue après commit. Aucune baseline 280/280 antérieure n'est utilisée pour qualifier B.1.

## Reproduction

Utiliser Node 24 installé, PostgreSQL 16 et suffisamment d'espace libre. Le seul nettoyage manuel réalisé est celui du cache de téléchargements npm `/Users/drame/.npm/_cacache`, environ 779 Mio, autorisé explicitement. Les projets, dépendances installées, bases préexistantes, caches navigateurs et captures ont été conservés. Une installation ultérieure peut retélécharger ses paquets npm.

Depuis `app/`, PATH commençant par `/opt/homebrew/opt/node@24/bin` :

```sh
npm run typecheck
npm run test:pilot -- --reporter=default --reporter=json --outputFile=qa/lot-b1/post-commit-results.json
npm run build
npm run build:pilot
npm run build:server
```

Prévisualiser le build démo sur `http://127.0.0.1:4173`, puis utiliser l'installation Playwright 1.58.2 déjà disponible via `NOVIA_PLAYWRIGHT_PACKAGE=/opt/homebrew/lib/node_modules/playwright` :

```sh
node scripts/qualify-lot-b1.cjs
```

Le script accepte `NOVIA_QA_OUTPUT` pour produire de nouvelles preuves sans écraser celles de livraison. Pour le parcours historique, utiliser `scripts/qualify-lot-b.cjs` avec un dossier distinct via la même variable. Exécuter les suites navigateur l'une après l'autre pour limiter l'espace des profils temporaires. Aucun téléchargement, compte client ni dépendance applicative ajouté.

## Limites

Durée de 10–15 minutes prévue, non mesurée avec une prospecte. Pas d'audit complet d'accessibilité de toute l'application. Les panneaux améliorés sont ceux du périmètre B ; le cockpit général et les interfaces quotidiennes restent dans le Lot C. Reputation, Referral, Campaigns et les intégrations réelles restent futurs.
