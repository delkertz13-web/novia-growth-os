# NOVIA — Lot B — SALES DEMO MODE

## Traçabilité

- **Branche :** `sales/lot-b-sales-demo`
- **Base documentaire :** commit `17ded03` (tête vérifiée de la PR #8, non fusionnée automatiquement)
- **Étude Planity préservée séparément :** branche locale `research/planity-feasibility`, commit `67a0e39`
- **P3.5 :** reste séparé et `PENDING`
- **Budget et connexions :** 0 €, aucun service payant, aucun compte client, aucune intégration externe

## Résultat

Le mode de présentation existant a été renforcé pour un rendez-vous commercial de 10 à 15 minutes :

- bandeau `DÉMO` permanent et mention explicite « aucun envoi réel » ;
- données fictives, horloge déterministe et remise à zéro complète ;
- mode présentation guidé avec étapes navigables ;
- scénarios déjà vérifiés : réservation fictive, récupération d’absence/annulation, contrôle humain, STOP/consentement, SmartFill simulé, Voice simulée, distinction potentiel/réservé/confirmé ;
- panneau « Périmètre commercial » qui sépare explicitement démo vérifiée, partiel, vision future et fonctionnalités simulées ;
- aucune simulation de Reputation, Referral ou Campaigns présentée comme opérationnelle ;
- aucune recréation du moteur métier existant.

## Vision produit consolidée

NOVIA est présenté comme un système propriétaire mutualisant événements, règles, consentements et indicateurs autour de plusieurs domaines : Acquire, Recovery, SmartFill, Retention, Reputation, Referral, Campaigns et Voice.

Les statuts utilisés dans la présentation sont :

- **IMPLEMENTED AND TESTED / DÉMO VÉRIFIÉE** : parcours présent dans le build démo et couvert par les tests existants ;
- **PARTIALLY IMPLEMENTED / PARTIEL** : une partie des règles ou indicateurs existe, sans promettre l’autonomie complète ;
- **DEMO ONLY / DÉMO SIMULÉE** : scénario local fictif, sans service externe ;
- **MISSING / VISION FUTURE** : non disponible dans ce lot ;
- **BLOCKED BY EXTERNAL INTEGRATION** : dépend d’une autorisation ou d’une intégration non qualifiée.

Les agendas existants restent compatibles avec la vision : NOVIA peut être complémentaire d’un agenda comme Planity ou fonctionner avec son propre agenda plus tard. Aucun connecteur Planity n’est développé dans ce lot. Les réglages de communication et les contrôles humains restent nécessaires pour éviter les doubles messages et doubles réservations.

## Fonctionnalités démontrables

| Parcours | Statut | Limite annoncée |
|---|---|---|
| Réservation depuis le site fictif | IMPLEMENTED AND TESTED | aucune réservation réelle |
| Annulation/absence → décision humaine → Recovery | IMPLEMENTED AND TESTED | messages simulés |
| SmartFill | DEMO ONLY | aucun contact externe |
| STOP, consentement, reprise humaine | IMPLEMENTED AND TESTED | règles démontrées localement |
| Potentiel / réservé / confirmé | IMPLEMENTED AND TESTED | montants fictifs, aucune rentabilité réelle |
| Voice | DEMO ONLY | aucun appel, SMS ou téléphonie réelle |
| Retention | PARTIALLY IMPLEMENTED | pas de réactivation autonome complète |
| Reputation, Referral, Campaigns | MISSING | vision future, à qualifier et construire |

## Vérifications

Les tests applicables restent ceux du projet existant ; aucune intégration ou dépendance supplémentaire n’a été ajoutée. La branche est limitée au mode démo et à sa documentation. Le build et la suite de tests doivent être exécutés avant ouverture d’une PR distante ; aucune fusion automatique n’est autorisée.

## Prochaine étape

Présenter le mode démo à une professionnelle avec les données fictives et recueillir les questions produit. Ne pas lancer le Lot C, ne pas déployer, ne pas activer GHL, Google, Planity, SMS, Voice réelle ou Scaleway avant validation explicite et qualification séparée.
