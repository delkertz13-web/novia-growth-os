# Preuves — Lot C

20 décembre 2026. Branche `sales/lot-c-pro-cockpit`, base B `e8544890b7ec7a90c2f58ff235143565a4c6f84c`. Code fonctionnel `5f49ee495612898906c93437c10b5760d6be5e03`. Les seules données utilisées sont fictives. Les preuves B/B.1 existantes restent intactes dans leurs propres dossiers.

## Résultats de la version fonctionnelle

| Preuve | Résultat et portée |
|---|---|
| `typecheck.log` | TypeScript application et serveur PASS |
| `build-demo.log`, `build-pilot.log`, `build-server.log` | Trois builds PASS ; configuration pilote séparée de la démo |
| `tests-final.log`, `tests-final-results.json` | 300/300 PASS, 26 fichiers, zéro ignoré/échoué, PostgreSQL obligatoire. 44 intégrations PG réelles + six contrôles serveur supplémentaires ; dix tests C ajoutés aux 290 B.1 |
| `final/browser-summary.json`, `final-browser.log` | 72/72 contrôles C PASS : 12 × six configurations ; Chrome 156.0.8078.80 et WebKit 26.0, desktop 1440×1000, mobile 393×852 et 320×740 dans les deux moteurs |
| `sales-final/browser-summary.json`, `sales-final.log` | 65/65 contrôles B.1 PASS sur ce code ; sept scènes, STOP entrant, retour/sortie/reset, isolation historique et Voice unique |
| `history/browser-summary.json`, `history.log` | 80/80 contrôles historiques lors du premier passage C. Passage intermédiaire, antérieur au dernier enrichissement explicatif des cartes de suivi ; le rejeu de tête de livraison est obligatoire ci-dessous |

Le chargement/échec de lecture est vérifié par `readStatus.test.ts` (travail asynchrone, erreur, heure conservée, nouvelle tentative, appels concurrents) et le rendu `CockpitPanels.test.ts`. Ces unités ne remplacent aucun test PostgreSQL et ne valent pas une qualification navigateur d’un compte pilote authentifié en panne. Les états vides sont réellement ouverts en navigateur à partir d’un état synthétique vide utilisant le stockage normal de la démo ; aucune route de test n’est ajoutée au produit.

## Contrôle après commit de la tête de livraison

Après le commit de documentation/preuves, rejouer **TypeScript, les trois builds, la suite complète PostgreSQL et les trois suites navigateur** sur cette tête, sans modification de code. Les sorties sont conservées dans `/private/tmp/novia-lot-c-delivery-<SHA court>/` pour éviter un cycle infini de commits de leurs propres journaux. Le SHA exact, les résultats et le chemin effectif sont consignés dans la description de la PR C. Une preuve plus ancienne ne valide pas à elle seule une nouvelle tête.

Le passage `e560be0` est intermédiaire : une revue ultérieure a contextualisé les libellés démo/pilote et la notice d’agenda inconnu. Tous les contrôles sont rejoués après ce complément ; seuls les résultats liés au SHA final de la PR valident la livraison.

La version fonctionnelle finale `7a1ee9b9377dda88727f6147d9112926094b3ba9` a ensuite passé les 300 tests, TypeScript, les trois builds et les 217 contrôles navigateur après son commit ; journaux dans `/private/tmp/novia-lot-c-delivery-7a1ee9b/`. La clôture de la confirmation humaine de défilement est uniquement documentaire : aucun code, contrat, dépendance ou configuration modifié. La PR distingue cette tête documentaire du code qualifié et conserve les preuves de `7a1ee9b` comme référence, après vérification de l’identité du code.

## Captures à consulter

- [Premier écran mobile 393 px](final/chrome-mobile-premier-ecran.jpg), [mobile 320 px](final/webkit-narrow-premier-ecran.jpg), [desktop](final/chrome-desktop-premier-ecran.jpg).
- [Accueil complet](final/chrome-desktop-accueil.jpg), [aide aux indicateurs](final/chrome-mobile-preuves-indicateurs.jpg).
- [SmartFill après acceptation fictive](final/chrome-mobile-smartfill.jpg), [agenda et responsabilités](final/chrome-mobile-agenda.jpg).
- [Résultats et période](final/chrome-mobile-resultats.jpg), [état vide](final/chrome-mobile-vide.jpg).
- Les scènes B.1 sont dans `sales-final/`. Chaque résumé JSON liste les captures et contrôles exacts, les versions et l’absence de tentative externe/API/erreur JS.

Les images pleine page incluent les barres fixes à leur position au moment de la capture. Les JPEG sont limités à 75/80 % de qualité ; les preuves précédentes ne sont ni effacées ni recompressées. Les navigateurs tournent successivement. Le contrôle de contraste ciblé C vaut 8,18:1 pour le texte explicatif testé ; l’agrandissement desktop est un zoom CSS 200 %, pas une mesure de toutes les technologies d’assistance.

## Safari natif

**Parcours ciblé réalisé après déverrouillage du Mac.** Voir [preuves natives et limites](native-iphone16/README.md). Safari du simulateur iPhone 16 iOS 26.2 : chargement C, reset, priorités, conversation/reprise humaine, clavier matériel et logiciel, refus/acceptation SmartFill, panneaux/Échap, agenda et résultats/périodes vérifiés. Le panneau d’aide a été corrigé pour parler d’attribution sans causalité présumée, puis rechargé dans Safari. Le défilement clavier fonctionne ; le défilement manuel de l’accueil est confirmé par le propriétaire : « Oui, le contenu défile ». La limite de commande de l’outil (glissements interprétés comme clics) reste documentée, mais la réserve de QA sur ce défilement de l’accueil est levée par ce contrôle humain. Aucun ancien écran en cache n’est une preuve C. WebKit mobile automatisé reste une preuve séparée ; aucun iPhone physique n’est testé.

## Tentatives conservées et corrections

`browser-attempt1` : le stockage initial de la démo n’était pas encore persisté ; le script initialise maintenant le scénario par son reset public. `browser-attempt2` / `browser-attempt3` : lecture `innerText` des montants séparée par la mise en page et les spans d’animation ; les montants du jour sont désormais fixes et leurs libellés lisibles ensemble. Le mois fictif est novembre 2026, indépendamment de la date réelle des tests. `browser-attempt4` : 66 contrôles verts avant ajout des captures de premier écran et du contrôle de contraste ; `final` ajoute ces derniers, soit 72 contrôles. `tests.log` / `tests-results.json` : premier passage 299 tests avant le dernier test de provenance ; ne pas le présenter comme les 300 finaux.

## Reproduction

Utiliser le Node 24 installé avec `PATH=/opt/homebrew/opt/node@24/bin:/usr/bin:/bin:/usr/sbin:/sbin`. Dans `app/` : `npm run typecheck`, `npm run build`, `npm run build:pilot`, `npm run build:server`, puis `npm run test:pilot` (PostgreSQL 16 local requis ; exécution autorisée hors restriction macOS de mémoire partagée).

Prévisualiser le build démo uniquement sur `127.0.0.1:4173`. Exécuter successivement `scripts/qualify-lot-c.cjs`, `scripts/qualify-lot-b.cjs`, `scripts/qualify-lot-b1.cjs` avec `NOVIA_PLAYWRIGHT_PACKAGE=/opt/homebrew/lib/node_modules/playwright`, `NOVIA_QA_JPEG=1` et un `NOVIA_QA_OUTPUT` **nouveau** par suite. Ne jamais écraser les preuves B/B.1. Les scripts interdisent les accès externes et vérifient l’absence d’appel backend pour la démo.

Budget 0 €. Aucun compte ni donnée cliente réelle, aucun envoi, intégration ou déploiement. STOP avant D, fusion et dépense.
