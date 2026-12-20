# NOVIA — Lot B / B.1 : clôture de la démonstration commerciale

Date : 20 décembre 2026. **Statut : IMPLEMENTED AND TESTED pour la démonstration commerciale locale ; clôture proposée à validation dans la PR #9.** Le Lot C reste non démarré. Ce statut ne rend pas les workflows futurs ou les intégrations réelles opérationnels.

## 1. Traçabilité

- Branche conservée : `sales/lot-b-sales-demo` ; PR [#9](https://github.com/delkertz13-web/novia-growth-os/pull/9), brouillon, sans fusion.
- Tête locale et distante vérifiée **avant toute modification** : `2a18fe2a9df65cd20347ac38641e18d597fc3980`.
- Base de la PR inchangée : `17ded03`, Lot A / PR #8, non fusionnée.
- Commit fonctionnel B.1 : `cbfd9da53dd656af0ca8747d9293a25ca3bfb294`. La qualification PostgreSQL complète après ce commit passe ; les mises à jour suivantes portent sur les preuves et la documentation.
- Rapports, preuves, script commercial et périmètre C existants lus avant développement.
- Les commits initiaux B (`ec4b31e`), qualification (`57ec850`) et publication (`2a18fe2`) restent dans l'historique.
- Branches A (`17ded03`), Planity (`67a0e39`) et P3.5 (`c467e68`) préservées. P3.5 reste PENDING.

L'évaluation du 18 décembre classait B partiel : le panneau commercial ne constituait pas un mode dédié. B.1 réalise les scènes manquantes ci-dessous ; la baseline ancienne 280/280 n'est pas utilisée pour valider cette livraison.

## 2. Fonctionnalités effectivement réalisées

| Exigence B.1 | Livraison | Preuve |
|---|---|---|
| Point d'entrée « Présenter NOVIA » | Lien visible du bandeau DÉMO et lien dans les commandes ; route démo dédiée `/presenter`, hors navigation quotidienne | Contrôles d'entrée/sortie Chrome/WebKit |
| Guide commercial 10–15 minutes | Sept étapes, progression, précédent/suivant, sortie et reprise au début ; durée prévue, explicitement non mesurée avec une prospecte | Script commercial et parcours navigateur |
| Avant / après intégré | Annulation de Manon : opportunité de 45 €, proposition fictive, pause humaine, retour après vérification, nouvelle réservation | État du suivi et attribution produits par le moteur |
| Créneau et absence | SmartFill fictif d'abord, puis absence de Julie et nouvelle réservation ; un agenda partagé, aucun chevauchement autorisé | Test du parcours complet et contrôles navigateur |
| Trois niveaux financiers | Potentiel / réservé / confirmé issus des calculs existants ; les réservations ne créent pas de preuve de paiement | Tests d'attribution ; montants avant/après visibles |
| Huit domaines | Vision complète, noms de travail et limites visibles ; Reputation, Referral et Campaigns explicitement futurs | Vérification des huit cartes |
| STOP entrant | Vrai événement synthétique `InboundMessageReceived`, registre d'opposition, conversation, suivi arrêté et audit | Tests moteur de scène et contrôles navigateur |
| Après STOP | Deux tentatives de relance et retour de la main humaine ne produisent aucun nouveau message automatique ; question de service et réservation volontaire possibles sans réinscription marketing | États, compteurs, messages W02 simulés et consentements vérifiés |
| Voice unique | Un clic joue un appel et un seul RDV ; revenir à l'étape ne rejoue pas l'appel | Double clic concurrent testé dans la session ; parcours historique rejoué |
| Reset et isolation | Session commerciale en mémoire indépendante ; remise à zéro reconstruit données, événements, identifiants et écritures simulées ; historique intact | Comparaison exacte des états et du stockage historique |
| Clavier / toucher / panneaux | Titres focalisés à chaque étape ; annulation du reset par Échap ; fermeture explicite du panneau DÉMO, boucle Tab/Maj+Tab et retour au déclencheur, y compris Safari/WebKit | Tests desktop et gestes tactiles mobile/320 px |

Le scénario avant/après distingue deux résultats : faire revenir Manon ne remplit pas automatiquement le créneau qu'elle a libéré. SmartFill traite ensuite ce créneau avec une autre cliente éligible. L'ordre des scènes a été corrigé après détection d'une collision légitimement refusée par le moteur ; aucune règle de disponibilité n'a été contournée.

## 3. STOP : effet réel et limites de consentement

Le bouton transmet « STOP » par le contrôle de simulation existant ; `receiveInbound` ajoute le message et l'enregistrement `state: opposed, purpose: marketing, source: inbound_stop`. L'interface ne modifie directement ni `optOut` ni le registre.

Le moteur conserve l'accord historique et peut conserver `consent.marketing = true` : c'est **l'opposition `optOut`** qui interdit les sollicitations. B.1 ne prétend donc pas avoir retiré un accord qui reste dans l'historique. Le consentement transactionnel initial est conservé.

La scène fait réellement avancer le suivi, reprendre puis rendre la main humaine, et retenter le suivi. Le nombre de nouveaux messages automatiques reste zéro. Elle joue ensuite une question approuvée demandée par Océane et une réservation qu'elle demande volontairement. Seule la confirmation transactionnelle W02 correspondante est consignée comme simulée ; l'opposition reste active et aucune réinscription explicite n'est créée.

L'audit présente la conversation, le registre, le journal existant, les actions du suivi arrêté et le message de service. Il ne s'agit pas d'une animation qui invente un résultat.

## 4. Architecture et périmètre conservés

`src/demo/sales/session.ts` compose une session sans persistance avec le moteur, les providers Mock, le profil et les fixtures existants. Les commandes de scène passent par les intentions NOVIA et les contrôles de démo existants. Un verrou d'action évite de rejouer une scène terminée ; il ne remplace pas les gardes métier.

Aucun changement de `src/core`, `src/engine`, du modèle de consentement, de l'API ou des écrans `src/pro` dans B.1. Le cockpit général est préservé. Les seules commandes de démo partagées modifiées concernent l'entrée commerciale et l'accessibilité de leur panneau.

La route commerciale est ajoutée par la composition démo ; l'export pilote des routes racines supplémentaires reste vide. Les libellés de scène ne figurent pas dans le bundle pilote. Les écrans quotidiens et le guide historique de 18 étapes sont conservés.

## 5. Espace disque et nettoyage autorisé

Au départ : environ **245 Mio libres** sur le volume Data. Le propriétaire a explicitement autorisé le seul nettoyage de `/Users/drame/.npm/_cacache`.

| Candidat relevé | Taille approximative | Risque / décision |
|---|---:|---|
| Cache de téléchargements npm `/Users/drame/.npm/_cacache` | 779 Mio | Nettoyé après accord explicite ; les installations futures peuvent retélécharger leurs paquets. Aucune dépendance installée supprimée |
| Cache navigateurs Playwright | 1,0 Gio | Conservé : moteurs nécessaires à la qualification hors ligne |
| Xcode DerivedData | 20 Kio | Conservé : gain négligeable, recompilation éventuelle |
| Cache Xcode | 4,1 Mio | Conservé : faible gain, régénération possible |
| Dépendances locales `app/node_modules` | 111 Mio | Conservées : requises pour tests/builds |
| Captures et preuves NOVIA | Plusieurs dizaines de Mio | Toutes conservées, y compris tentatives intermédiaires ; aucun nettoyage |

Le nettoyage a rendu environ **1 Gio disponible**, ce qui a permis PostgreSQL complet. Les lancements simultanés de plusieurs navigateurs ont encore rencontré un manque d'espace ; les derniers contrôles sont exécutés séparément. Les profils éphémères créés par les outils suivent leur nettoyage automatique normal. Aucune donnée personnelle, base préexistante, projet ou capture de preuve n'a été supprimé manuellement.

Node 24.20.0 installé est utilisé avec un PATH limité aux commandes ; aucun système de sécurité, assertion ou paramètre de base n'a été affaibli. Le blocage macOS de mémoire partagée est traité par l'exécution locale autorisée des tests, sans remplacer PostgreSQL par un mock.

## 6. Résultats de qualification courants

| Vérification | Résultat |
|---|---|
| Suite complète après commit fonctionnel B.1 | **290/290 PASS**, 23 fichiers, zéro test ignoré ou échoué |
| Intégrations réelles PostgreSQL 16.16 | 44 tests via PostgreSQL, inclus dans les 290 : migrations, persistance, authentification, isolation, ordonnanceur, sauvegarde/restauration et P3 |
| Nouvelles scènes B.1 | 10 tests : annulation, STOP entrant, blocage après reprise humaine, service/transactionnel, Voice concurrent unique, SmartFill/absence, reset déterministe, isolation historique, ordre invalide et parcours complet sans collision |
| TypeScript application et serveur | PASS |
| Builds démo, pilote et serveur | PASS |
| Nouveau parcours Chrome/WebKit | **65 contrôles PASS** : 13 par configuration, desktop 1440 × 1000, mobile 393 × 852 et WebKit 320 × 740 |
| Parcours historique Chrome/WebKit | **80 contrôles PASS** : 20 par configuration desktop/mobile, incluant KPI, reset, Voice unique, attribution et contrôle humain |
| Réseau des contextes automatisés | Zéro erreur JavaScript, tentative de requête externe et appel backend NOVIA |
| Séparation pilote/démo | Tests d'architecture verts et absence des libellés commerciaux B.1 dans les fichiers JS pilote |

Les preuves courantes sont indexées dans [qa/lot-b1/README.md](qa/lot-b1/README.md). Les captures de livraison sont dans `qa/lot-b1/final/` (nouveau parcours) et `qa/lot-b1/history-final/` (historique). Les anciennes captures du 18 décembre et les essais intermédiaires sont conservés, mais ne servent pas à déclarer la nouvelle tête verte.

La qualification native iPhone 16 du 18 décembre reste historique. B.1 est vérifié sur WebKit mobile émulé et gestes tactiles ; il n'annonce pas un nouveau passage complet sur un iPhone physique ou le simulateur Xcode.

## 7. Préparation commerciale réelle et limites

**Lot B / B.1 terminé dans son périmètre local fictif.** Les trois manques centraux du 18 décembre sont comblés : point d'entrée et guide dédiés, avant/après intégré, STOP entrant effectivement traité. Les libellés principaux sont en français ; les termes techniques restent dans l'audit explicatif lorsque nécessaires.

Sont démontrables : annulation, absence, récupération, SmartFill simulé, contrôle humain, STOP reçu, services autorisés après opposition, attribution, Voice scriptée, retour et reset sans modification de l'historique.

Restent hors de cette clôture : workflows complets Acquire/Retention/Reputation/Referral/Campaigns, réactivation autonome, SmartFill de production, agenda externe synchronisé, canaux et paiements réels. La vision de huit domaines ne change pas leur statut de la roadmap E1–E7.

Aucune mesure de durée ou d'efficacité commerciale avec une prospecte, aucun chiffre d'affaires réel, aucune causalité SEO et aucun accès API Google/Planity ne sont prétendus. L'offre entière n'est pas pour autant PILOT READY ou LIVE READY.

## 8. Livraison et arrêt

La PR #9 reste la PR du Lot B, sur sa base existante. Aucune fusion ni réécriture des branches A, Planity ou P3.5. Le script commercial et la roadmap sont actualisés ; `NOVIA-LOT-C-SCOPE.md` indique que le solde B est réalisé et que C attend sa propre validation.

**Budget engagé : 0 €. Aucun compte client, donnée cliente réelle, message/appel/paiement, intégration Google/Planity/GHL ou déploiement Scaleway. STOP avant Lot C, toute fusion et toute dépense.**
