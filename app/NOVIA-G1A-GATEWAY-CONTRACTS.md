# NOVIA — G1A — Contrats de la passerelle NOVIA–GHL

**Contrat préparatoire, aucun client réseau GHL livré.** [Architecture G0](NOVIA-GHL-COCKPIT-ARCHITECTURE.md) et [sources de vérité](NOVIA-GHL-SOURCE-OF-TRUTH.md) font autorité. Le [simulateur G1A](src/ghlFirst/simulator.ts) et ses [tests](src/ghlFirst/simulator.test.ts) vérifient des invariants locaux ; ils ne sont ni un adaptateur HTTP ni une preuve de comportement GHL réel. Les anciens `src/providers/ghl` restent non connectés et reflètent une architecture antérieure ; leur migration demande un lot distinct et des tests de composition.

## Frontière, identité et autorisation

`React NOVIA → API NOVIA authentifiée → passerelle serveur → GHL location`. Le navigateur ne reçoit jamais OAuth token, Private Integration token, secret webhook ni clé de signature. Toute requête porte un utilisateur NOVIA authentifié, `businessId`, rôle, `locationId` résolu côté serveur et intention. Le serveur compare le tenant de session à la table `businessId ↔ locationId`, vérifie la permission par action et refuse les données d'une autre location. Les tokens sont chiffrés/stockés côté serveur avec rotation et accès minimal ; aucune valeur réelle en G1A. Scopes à demander seulement pour les lectures/commandes effectivement retenues, puis vérifier 401/403 dans le plan/sous-compte. [Scopes GHL](https://marketplace.gohighlevel.com/docs/Authorization/Scopes/).

| Besoin cockpit | Objet/API officielle candidate | Réponse NOVIA obligatoire |
|---|---|---|
| Contacts/source/consentement | [Contacts](https://marketplace.gohighlevel.com/docs/ghl/contacts/contacts/) + champs compatibles | ID GHL, ID NOVIA, source, `fetchedAt`, état de preuve ; inconnu explicite. |
| Agenda | [Calendar events](https://marketplace.gohighlevel.com/docs/ghl/calendars/calendar-events/index.html), free slots | ID RDV, statut, version/date, agenda maître, fraîcheur ; Planity jamais temps réel par export. |
| Opportunités | [Opportunities](https://marketplace.gohighlevel.com/docs/ghl/opportunities/opportunities/) | Une opportunité n'est ni RDV ni revenu confirmé. |
| Conversations | [Search conversations](https://marketplace.gohighlevel.com/docs/ghl/conversations/search-conversation/) et messages | Distinguer réponse entrante, intention, envoi accepté, livraison ; main humaine visible. |
| Satisfaction | Enquête/champ GHL **si** mapping note 1–10+RDV testé ; sinon registre NOVIA minimal | Score, réponse datée, prestation, source et état de qualification ; pas de note déduite. |
| Réputation | [List reviews](https://marketplace.gohighlevel.com/docs/ghl/reputation/list-reviews/index.html) | Avis avec ID Google/GHL, page, auteur public et date ; lien au contact seulement si preuve, sinon `UNKNOWN`. |
| Résultat | RDV, opportunité, paiements/preuves éventuels | Trois niveaux, période, provenance et dédoublonnage par RDV. |

## Commandes et journal

Contrat de commande proposé : `{businessId, locationId, actorId, intentId, operation, objectRef, expectedVersion, purpose, payloadHash}`. Réponse : `planned | accepted | observed | conflict | needs_review | rejected`, avec `source`, `observedAt`, `externalId?`, `reason`, `auditRef`. Une écriture n'est permise que vers **le système maître déclaré**. Le journal serveur conserve une clé unique `(locationId, intentId, operation)` et l'ID GHL observé ; journaliser aussi les refus, sans coordonnées personnelles dans les logs. Un timeout produit `needs_review` et une lecture de rapprochement avant tout nouveau POST. La [création de contact](https://marketplace.gohighlevel.com/docs/ghl/contacts/create-contact/index.html) ne garantit pas `Idempotency-Key` et la [mise à jour](https://marketplace.gohighlevel.com/docs/ghl/contacts/update-contact/index.html) n'offre pas de contrôle `If-Match` fiable : aucune promesse « exactement une fois » côté GHL avant test. `429` → respecter le délai de reprise et garder l'intention incertaine ; `401/403` → couper les écritures, signaler la permission/connexion ; `409` ou divergence → revue humaine ; `5xx/timeout` → lecture puis retry contrôlé ; jamais un deuxième envoi via E2.

## Webhooks et fraîcheur

Réception serveur uniquement, corps brut et signature vérifiée selon la [documentation webhook GHL](https://marketplace.gohighlevel.com/docs/webhook/WebhookIntegrationGuide/) **avant** traitement ; secret côté serveur. Rejeter mauvaise signature, mauvaise location, événement inconnu. Stocker `(locationId,eventId)` et horodatage/version ; accusé après écriture durable ; replay idempotent. Événement tardif ne rétrograde pas un RDV plus récent ; une correction attestée peut annuler la suite. Si l'événement ne porte pas de version exploitable, relire l'objet maître avant décision. Marquer `stale` si le cache dépasse le seuil approuvé (5 min **uniquement dans le banc synthétique**, à calibrer en G1B) ; ne jamais réserver sur cache périmé. Preuve d'absence de webhook ≠ preuve d'absence de changement.

## Double moteur et démo

`executionAuthority = GHL` interdit l'ordonnanceur, l'outbox et le transport E2 pour W01–W04, W05/W09 et W12 sur cette location. Un mode `shadow` peut comparer des décisions, sans effet. Si GHL ne sait pas appliquer une garde critique au dernier instant, **désactiver le workflow** et conserver une tâche humaine ; ne pas créer un envoi de secours NOVIA. La démo historique utilise ses données et fournisseurs fictifs indépendants et son reset ; aucun `locationId` réel ne peut entrer dans ce mode. Contrôle de composition G1B requis avant tout basculement.

## Ce que le simulateur prouve et ne prouve pas

Le [banc](NOVIA-G1A-TEST-MATRIX.md) couvre isolation, lecture sourcée, intentions idempotentes, STOP/humain, rappels obsolètes, événements rejoués/tardifs, conflit de créneau, timeout incertain, note/avis/parrainage et niveaux financiers sur **fixtures**. Son `signatureValid` est une entrée de test, pas une implémentation cryptographique. Ses Maps en mémoire ne sont pas un journal durable ni un verrou PostgreSQL distribué. Signature, OAuth, quotas, événements GHL, concurrence réelle, connexion Google et coûts restent des portes G1B.
