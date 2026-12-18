# NOVIA — Lot B : audit et qualification finale

Date : 18 décembre 2026. **Verdict : qualification réalisée ; Lot B PARTIALLY IMPLEMENTED au regard du cahier des charges.** La démo existante est démontrable localement. Un véritable mode commercial dédié et l'intégration complète du récit de croissance restent incomplets. Aucun statut SALES READY complet, PILOT READY ou LIVE READY n'est attribué.

## 1. Traçabilité et correction du rapport initial

- Branche de travail : `sales/lot-b-sales-demo`.
- Base explicite : `17ded03`, tête de la PR #8 du Lot A, non fusionnée.
- Commit B audité : `ec4b31e`.
- Ce commit ne changeait que trois fichiers : `DemoBanner.tsx` (+25 lignes de panneau), `app.css` (+46 lignes de style), ce rapport (+56 lignes).
- Horloge déterministe, reset, guide 18 étapes, bannière fictive, moteur et scénarios fonctionnels existaient **avant** ce commit. Le rapport initial les attribuait trop largement au Lot B.
- Le texte « renforcé pour 10–15 minutes » ne constituait ni un nouveau scénario intégré ni une preuve de durée.
- Les modifications de qualification ci-dessous poursuivent B ; aucun code C ou E n'est développé.

## 2. Audit précis du cahier des charges de lancement

Évaluation du code `ec4b31e` puis état après qualification. « Satisfait » n'implique pas que la fonctionnalité ait été créée en B.

| Exigence initiale | À ec4b31e | État après qualification et preuve |
|---|---|---|
| Vérifier PR #8, commit et périmètre documentaire | PARTIEL : lecture distante échouée lors du lancement | SATISFAIT : GitHub confirme tête 17ded03, base c5d4b1b, 6 fichiers Markdown, PR ouverte/brouillon |
| Préserver Planity, P3.5 et ne pas fusionner | SATISFAIT localement | SATISFAIT : références préservées, aucune fusion |
| Vision plus large que Recovery | PARTIEL : mention dans panneau/rapport | Offre, playbook et roadmap consolidés ; produit encore centré réservation/Recovery, futur explicitement annoncé |
| Huit domaines nommés dans offre ET roadmap | MANQUANT : anciens six piliers, Campaigns absent de la roadmap | SATISFAIT documentaire : huit domaines, E1–E7, Voice transversale |
| Un moteur partagé et des règles mutualisées | SATISFAIT : architecture existante inchangée | SATISFAIT : core/engine/domain/providers préservés, aucune duplication |
| Deux configurations d'agenda, éviter double saisie | PARTIEL : autorité Planity/NOVIA et copie observée existantes | PARTIEL : documentation clarifiée ; suppression de la ressaisie Planity non livrée |
| Matrice des automatismes de l'agenda et désactivation par communication | MANQUANT au-delà du champ externalReminders | PARTIEL : matrice cible documentée, configuration individuelle non développée |
| Reputation obligatoire et configurations Google A/B/C | MANQUANT : libellé de vision seulement | SATISFAIT comme spécification dans offre/E5 ; fonctionnalité MISSING, API bloquée |
| Avis authentiques, suivi, réponses validées, alertes, thèmes, visibilité, témoignages | MANQUANT | Critères E5 documentés ; aucun de ces flux n'est opérationnel |
| Interdictions faux avis, filtrage, récompenses, promesses Google | MANQUANT dans les nouveaux livrables B | SATISFAIT documentaire ; tests fonctionnels futurs à écrire en E5 |
| Referral : liens/codes, récompenses, prestation, attribution, anti-abus, STOP | MANQUANT : libellé et types seulement | Spécifié en E6 ; programme MISSING |
| Campaigns : pages, règlement, consentement facultatif, tirage, récompenses, conversion | MANQUANT | Spécifié en E7 ; parcours MISSING |
| Roadmap conserver B/C/D et élargir E avec acceptation | MANQUANT | SATISFAIT documentaire : E1–E7 et périmètre C préparés |
| Statuts réels, aucune nouvelle spécification déclarée opérationnelle | PARTIEL : « démo vérifiée » pouvait masquer une absence de flux | Clarifié : logique locale, simulation, partiel, manquant et intégration bloquée sont distincts |
| Mode professionnel fictif et resettable | SATISFAIT par l'existant | SATISFAIT : navigateur, reset et KPI contrôlés |
| Présentation 10–15 min à une inconnue | PARTIEL : guide historique 18 étapes inchangé | PARTIEL : script écrit 12–15 min ajouté ; durée réelle avec prospect non mesurée, mode dédié absent |
| Présentation de l'établissement fictif / situation avant NOVIA | PARTIEL / MANQUANT comme scènes intégrées | Script de présentation livré ; avant/après intégré MISSING |
| Annulation et absence récupérées | SATISFAIT par l'existant | SATISFAIT : W03 et W04 rejoués dans les quatre contextes navigateur |
| SmartFill simulé, contrôle humain | SATISFAIT par l'existant | SATISFAIT : réservation fictive, exclusions et pause/reprise vérifiées |
| STOP et consentement | SATISFAIT dans le moteur ; PARTIEL dans le guide de vente | Tests unitaires et baseline PostgreSQL verts ; exclusions visibles, scène STOP entrant dédiée MISSING |
| Potentiel, réservé et confirmé | SATISFAIT par l'existant | SATISFAIT : assertions moteur, chiffres de départ et écran ; avertissement mobile corrigé |
| Vision fidélisation, réputation, parrainage, campagnes transparente | PARTIEL : panneau groupé uniquement | SATISFAIT documentaire, PARTIEL dans l'application ; aucun futur moteur simulé comme opérationnel |
| Préserver démo historique / ne pas recréer le moteur | SATISFAIT | SATISFAIT : guide, seed, moteur et tests historiques inchangés |
| Tests, build, navigateur, captures et rapport réel | MANQUANT lors de la livraison initiale | Réalisé avec preuves ; dernière intégration PostgreSQL bloquée par disque plein, voir section 4 |
| Branche et PR B dédiées, base documentée | PARTIEL : branche seulement | Branche dédiée, base 17ded03 ; état de publication consigné en section 7 |
| 0 €, sans intégration réelle ni données clientes, arrêt avant C | SATISFAIT | SATISFAIT ; aucun retour d'une amie/professionnelle exigé comme condition |

Un libellé, type, écran de réglage, seed ou historique d'attribution n'est jamais considéré comme le développement d'un workflow complet.

## 3. Modifications de cette qualification

- Consolidation de l'offre, du playbook, de la roadmap, de la matrice de responsabilités des communications et du renvoi depuis la roadmap historique.
- E1 acquisition/conversion, E2 relances/Recovery/SmartFill, E3 satisfaction/fidélisation, E4 réactivation, E5 Reputation, E6 parrainage, E7 campagnes : existant, manquant, dépendances, acceptation et développement gratuit local précisés.
- Script écrit `NOVIA-SALES-DEMO-SCRIPT.md` et périmètre proposé `NOVIA-LOT-C-SCOPE.md`.
- Correctif UI Voice : avec les animations réduites, les réexécutions de l'effet React pouvaient lancer un second appel scripté après la première écriture store. Le verrou local `useRef` rend l'exécution unique pour l'appel affiché. La vérification navigateur exige maintenant exactement +1 appel, +1 rendez-vous et Margaux comme première appelante, dans quatre configurations.
- Correctif UI Revenus : retour à la ligne du badge financier qui était tronqué sur Safari iPhone ; capture avant/après et assertion de largeur.
- Script de qualification navigateur reproductible, résultats et captures dans `qa/lot-b/`. Aucune dépendance applicative ajoutée.
- Aucun changement des règles métier, moteurs, schémas, API, assertions ou dispositifs de sécurité.

## 4. Tests et diagnostic de l'environnement

| Vérification | Résultat réel | Preuve |
|---|---|---|
| TypeScript application et serveur après correctifs | PASS | qa/lot-b/typecheck.log |
| Build Vite démo après correctifs | PASS | qa/lot-b/build-demo.log |
| Build pilote après correctifs | PASS | qa/lot-b/build-pilot.log |
| Build serveur après correctifs | PASS | qa/lot-b/build-server.log |
| Suite complète avant les correctifs UI | 280/280 PASS, 22 fichiers, aucun ignoré, PostgreSQL réel | baseline-full-results.json / baseline-full.log |
| Suite unitaire après correctifs | 236/236 PASS, 16 fichiers, aucun ignoré | unit-final-results.json / unit-final.log |
| Nouvelle suite complète après correctifs, parallèle | 239 PASS, 18 FAIL, 23 non exécutés ; 3 erreurs de nettoyage en cascade | tests.log |
| Nouvelle suite complète après correctifs, série | 243 PASS, 12 FAIL, 25 non exécutés | tests-serial.log / unit-integration-results.json |
| Chrome desktop et mobile | 20/20 chacun | chrome-*-results.json |
| WebKit desktop et mobile | 20/20 chacun | webkit-*-results.json |
| Scénarios historiques, reset, KPI, STOP et invariants | PASS dans la baseline complète ; tests unitaires finaux verts | demo-ready, scenario, consistency, operations, stop, architecture |
| Nouvelles scènes Sales Demo | Panneau B, navigation du guide, transparence, reset vérifiés ; pas de nouveau scénario métier implémenté | navigateur et audit du diff |

**Trois causes distinctes :**

1. Le Node 25 global cherche `/opt/homebrew/opt/simdjson/lib/libsimdjson.30.dylib`, absent de ce chemin. Utiliser Node 24.20.0 installé via un PATH limité à la commande résout le lancement. Aucun lien de bibliothèque ou réglage système global modifié.
2. L'exécution restreinte refuse `shmget(..., 03600)` pendant `initdb` : erreur « could not create shared memory segment: Operation not permitted ». L'exécution locale autorisée hors de cette restriction a permis les 280 tests complets sur PostgreSQL 16.16. Aucun mock de base ajouté.
3. Plus tard, le volume Data est presque plein : environ 218 Mo libres, puis moins de 200 Mo. PostgreSQL échoue à étendre/créer ses fichiers `base/...` avec **No space left on device** ; les erreurs de pool/cleanup suivent l'échec de création des bases. La relance en série ne suffit pas. Ce n'est pas une assertion métier échouée pour cause de comportement démontré, mais **la dernière intégration complète reste non validée**. Aucune suppression de données personnelles, réduction d'assertions ou requalification artificielle des tests ignorés.

La baseline verte est conservée et datée séparément ; elle ne remplace pas une nouvelle intégration complète après correctifs. Recommandation opérationnelle : rendre au moins quelques Go disponibles par un nettoyage choisi par le propriétaire, puis relancer `npm run test:pilot` sur la tête courante.

Les avertissements Vite de futur chargement de configuration et Web Crypto expérimental restent non bloquants ; ils ne sont pas supprimés.

## 5. Qualification visuelle et captures

- Chrome 156.0.8078.80 : desktop 1440 × 1000 et mobile émulé 393 × 852.
- WebKit 26.0 via Playwright 1.58.2 déjà installé : mêmes dimensions, parcours complets.
- 80 contrôles navigateur PASS au total : navigation, réservation synthétique, absence/annulation, SmartFill, contrôle humain, Voice unique, niveaux financiers, reset répété, absence de débordement sur les écrans testés.
- Aucune erreur JavaScript, tentative de requête externe ou requête backend NOVIA dans les contextes automatisés.
- iPhone 16 natif Simulator, iOS 26.2 : Safari local, cockpit/KPI, commandes, reset, navigation NOVIA, SmartFill et lien Revenus réellement manipulés. Capture du badge financier avant/après correction.
- Safari desktop natif : lancement très lent, aucun parcours local complet qualifié ; WebKit desktop est vérifié séparément.
- 50 captures produites ; index et limites dans [qa/lot-b/README.md](qa/lot-b/README.md).
- Principaux écrans : [cockpit desktop](qa/lot-b/webkit-desktop-dashboard.png), [panneau commercial mobile](qa/lot-b/webkit-mobile-sales-panel.png), [SmartFill mobile](qa/lot-b/chrome-mobile-smartfill.png), [Voice](qa/lot-b/webkit-mobile-voice.png), [revenus iPhone corrigés](qa/lot-b/iphone16-safari-revenue-after-fix.png).

**Limites UX ouvertes :** les termes anglais (Acquire, Retention, Revenue), les codes techniques de certains détails et le regroupement des futurs domaines demandent encore clarification. Les panneaux n'ont pas tous une fermeture explicite au toucher ni une gestion du focus entièrement qualifiée. Le guide historique comporte 18 étapes, sans sections avant/après et vision future intégrées. Les contrôles visuels réalisés ne sont pas un audit complet d'accessibilité.

## 6. Démontrable et préparation commerciale réelle

Fonctionnent localement : site et réservation fictive, agenda NOVIA fictif, validation humaine, W03/W04, STOP/consentements, SmartFill simulé, fiches/messages, reprise humaine, attribution et preuves de paiement fictives, Voice scriptée et reset.

Manquent comme parcours complets : pipeline d'acquisition, fidélisation/satisfaction, réactivation autonome, avis/témoignages, programme de parrainage, concours/campagnes, orchestration SmartFill de production et connecteurs réels. Le panneau B et les documents n'en changent pas le statut.

L'architecture propriétaire est conservée : événements → moteur commun → gardes/contrôle → providers. L'agenda faisant foi est unique. Une copie Planity manuelle ou un export n'autorise pas de promesse de disponibilité temps réel. Les futures communications partagent responsabilités, plafonds, consentements et STOP.

**Préparation : DEMO READY pour les parcours locaux vérifiés, SALES READY complet non démontré.** Aucun tarif définitif, gain commercial, causalité SEO ou résultat financier réel n'est déduit de ces simulations.

## 7. Conservation Git et publication

Références vérifiées avant commit de qualification :

| Travail | Branche | Commit préservé |
|---|---|---|
| Lot A | sales/lot-a-commercial-readiness | 17ded03 |
| Lot B initial | sales/lot-b-sales-demo | ec4b31e |
| P3.5 | pilot/p3.5-scaleway-qualification | c467e68 |
| Étude Planity | research/planity-feasibility | 67a0e39 |

PR #8 : ouverte, brouillon, six fichiers documentaires, base `c5d4b1b`. PR #7 : ouverte, brouillon, tête `c467e68`, P3.5 PENDING. La qualification B ne réécrit pas ces branches. L'historique Planity reste séparé, sans cherry-pick dans B.

Branches Planity et B publiées avec succès dans le dépôt existant après autorisation de cette qualification, sans contournement des protections. [PR #9 dédiée au Lot B](https://github.com/delkertz13-web/novia-growth-os/pull/9), ouverte en brouillon, base `sales/lot-a-commercial-readiness` au commit `17ded03` : elle ne contient pas le Lot A comme un nouvel ajout. Le commit de qualification initial est `57ec850`, suivi de la mise à jour documentaire de publication. Les branches A et P3.5 sont inchangées ; aucune fusion automatique.

## 8. Périmètre exact suivant et arrêt

Le Lot C proposé est documenté dans [NOVIA-LOT-C-SCOPE.md](NOVIA-LOT-C-SCOPE.md) : accueil/attention, décisions et contrôle, résultats, vocabulaire/navigation, agenda observé, accessibilité et mobile. Il réutilise le moteur ; D conserve l'onboarding, E conserve les nouveaux workflows et F la mise en service.

Avant d'autoriser C, valider ce verdict partiel, conserver le solde B identifié (mode commercial dédié, avant/après, guide court, scène STOP), et traiter l'espace disque pour une nouvelle intégration complète. Aucun entretien ou avis d'une amie/professionnelle ne conditionne le développement.

**STOP avant Lot C, toute fusion, dépense ou intégration réelle.** Budget engagé : 0 €. Aucun compte client réel, aucune donnée personnelle cliente, aucun message/appel/paiement, aucun Google/Planity/GHL réel, aucun déploiement Scaleway.
