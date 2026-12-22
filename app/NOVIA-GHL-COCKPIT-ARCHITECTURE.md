# NOVIA — G0 — Cockpit propriétaire alimenté par GHL

Décision : conserver l'interface NOVIA actuelle ([Lot C](NOVIA-LOT-C-REPORT.md), app/src/pro et app/src/pilot/ui). Le client n'est pas obligé de travailler dans une simple marque blanche GHL. Les [API officielles](NOVIA-GHL-CAPABILITY-MATRIX.md) permettent d'étudier une passerelle, mais aucun écran n'est connecté en G0.

```text
Navigateur NOVIA (mobile/desktop)
  → API NOVIA authentifiée, tenant et rôle
  → passerelle NOVIA–GHL : cache sourcé, règles de lecture/écriture, audit
  → OAuth / jeton de sous-compte côté serveur, scopes minimaux
  → Contacts · Calendars · Conversations · Opportunities · Payments · AI (si activés)
  ← webhooks signés + réconciliation périodique
```

Le navigateur ne reçoit jamais de jeton GHL. Un établissement NOVIA correspond à un locationId GHL autorisé ; le serveur contrôle **tenant + rôle + scope** avant tout appel. Vérifier la signature des [webhooks](https://marketplace.gohighlevel.com/docs/webhook/WebhookIntegrationGuide/), dédoublonner, conserver l'événement brut minimal, réconcilier via lecture API et exposer date/source/erreur. L'auth et la RLS existantes ([P2](P2-PILOT-BACKEND-REPORT.md)) restent un point de départ, pas une preuve d'isolation GHL. Les [scopes](https://marketplace.gohighlevel.com/docs/Authorization/Scopes/) et [rôles](https://help.gohighlevel.com/support/solutions/articles/155000002544) doivent être testés par location.

## Contrats écran par écran

| Écran NOVIA | Données et source de vérité cible | API / permission / événement à qualifier | Actions NOVIA et repli |
|---|---|---|---|
| Accueil/priorités | RDV, conversations non lues, opportunités et tâches ; GHL ou agenda externe selon [autorité](NOVIA-GHL-SOURCE-OF-TRUTH.md) | [RDV](https://marketplace.gohighlevel.com/docs/ghl/calendars/calendar-events/index.html), [conversations](https://marketplace.gohighlevel.com/docs/ghl/conversations/search-conversation/), [opportunities](https://marketplace.gohighlevel.com/docs/ghl/opportunities/opportunities/), webhooks | Ouvrir le détail et valider/refuser ; montrer chargement, erreur, heure du dernier état ; masquer action si fraîcheur insuffisante. |
| Agenda et détail RDV | GHL Calendar si maître ; Planity/autre = observation sourcée | Free slots, Get/Create/Update appointment, scopes calendriers ; webhook appointment | Voir, déplacer/annuler si GHL maître et droits prouvés ; sinon ouvrir agenda faisant foi et exiger contrôle humain. Jamais deux écritures. |
| Clientes/prospects | Contacts GHL + provenance/consentement NOVIA | [Contacts](https://marketplace.gohighlevel.com/docs/ghl/contacts/contacts/index.html), champs/tags ; événements contact | Rechercher/qualifier, upsert prudent ; doublon ou conflit = file de réconciliation. Aucun import ne crée un consentement. |
| Messages/prise en main | Conversations GHL et statut de responsabilité | [Search/Messages](https://marketplace.gohighlevel.com/docs/ghl/conversations/messages/index.html), permission conversations ; webhooks inbound | Lire/répondre seulement si canal autorisé ; STOP, main humaine et cadence revérifiés côté serveur ; échec d'envoi visible, aucune illusion « envoyé ». |
| Récupérations et SmartFill | Événements RDV GHL ; décisions/attribution NOVIA ; attente déclarée | RDV, Contacts, Opportunities, webhooks ; étape métier NOVIA seulement si GHL ne garantit pas concurrence | Proposition, validation/refus, expiration. Une seule réservation ; sélection ≠ contact. Pas d'autonomie Planity. [E2](NOVIA-LOT-E2-REPORT.md). |
| Résultats financiers | RDV, paiements/preuves et attribution NOVIA | [Orders/transactions](https://marketplace.gohighlevel.com/docs/ghl/payments/orders/index.html), appointments, opportunities | Afficher potentiel/réservé/confirmé avec période/provenance ; erreur ou preuve absente = niveau inférieur. |
| Réglages/onboarding | BusinessProfile NOVIA vérifié ; GHL location/custom values en projection | [Custom Values](https://marketplace.gohighlevel.com/docs/ghl/locations/custom-value/index.html), champs, permissions | Configurer avec approbation ; changement de responsabilité ne publie pas un workflow automatiquement. |
| Présenter NOVIA | Démo synthétique locale | Aucune API GHL | Conserver sept scènes, reset et bandeaux de simulation. [B.1](NOVIA-LOT-B-REPORT.md). |

## Commandes et erreurs

Une action de cockpit produit une intention NOVIA authentifiée. La passerelle relit l'état et l'autorité, puis écrit dans **un seul** système maître. Elle mémorise clé locale, ID externe, résultat et temps ; un timeout déclenche une lecture de réconciliation **avant** retry. L'[API contact Create ne prend pas Idempotency-Key](https://marketplace.gohighlevel.com/docs/ghl/contacts/create-contact/index.html) et l'[Update ignore If-Match](https://marketplace.gohighlevel.com/docs/ghl/contacts/update-contact/index.html), donc ne pas promettre exactement une fois sans mécanisme supplémentaire testé. En cas de 401/403, limite de taux, panne ou divergence : état « à vérifier », pas de faux succès ni d'envoi de secours non autorisé.

## Un seul moteur actif

En mode GHL FIRST, GHL exécute les séquences natives publiées et le calendrier/CRM sont maîtres lorsque l'établissement choisit GHL. Le moteur E2 local reste banc de référence/shadow, sans envoyer une deuxième séquence. NOVIA garde la **politique** (STOP, preuve de consentement, contrôle humain, attribution), l'UX et éventuellement l'arbitrage SmartFill que GHL ne couvre pas. Si une garde critique ne peut pas être imposée à l'envoi GHL, le workflow correspondant reste désactivé jusqu'à solution testée. Les éventuelles [actions Marketplace](https://marketplace.gohighlevel.com/docs/marketplace-modules/CustomActions/) nécessitent app/endpoint/permissions et ne sont pas présumées disponibles. [Blueprint](NOVIA-GHL-WORKFLOW-BLUEPRINT.md).

## Conditions de qualification G1

Sur deux sous-comptes **synthétiques** : isolation, OAuth/scopes, webhook signé/rejoué/retardé, reconnexion, concurrence RDV, STOP en cours de séquence, main humaine, panne de passerelle, coût par action, mobile 320/393, clavier et absence de jargon. Ne pas publier des automatismes de contact avant ces preuves. Aucun déploiement ou jeton n'est créé en G0.
