# NOVIA — G0 — Sources de vérité et cas Planity

Règle G0 : une donnée métier possède **une autorité d'écriture déclarée** par établissement ; NOVIA peut conserver un instantané sourcé, jamais une seconde vérité silencieuse. Le choix existant d'agenda et la provenance viennent de [P3](P3-PILOT-READINESS-REPORT.md), [D](NOVIA-LOT-D-SETTINGS-MATRIX.md) et de l'[étude Planity](https://github.com/delkertz13-web/novia-growth-os/blob/research/planity-feasibility/app/NOVIA-PLANITY-FEASIBILITY-STUDY.md). Aucun scénario ci-dessous n'est connecté.

| Objet | Scénario GHL agenda | Scénario Planity conservé | Autre agenda externe | Invariant NOVIA |
|---|---|---|---|---|
| Contact/coordonnées | GHL CRM maître après migration vérifiée | GHL peut être CRM maître **si** transfert autorisé ; Planity garde ses propres données, sans déduire leur synchronisation | Même principe | Déduplication prudente, ID de correspondance, source/provenance et consentement documentés. |
| Rendez-vous/disponibilité | GHL Calendar maître ; API RDV/free slots + événements à tester | **Planity maître** ; module de réservation ou export ne donne pas une disponibilité NOVIA temps réel | Agenda externe maître | Une seule écriture dans l'agenda faisant foi ; inconnu ou périmé = pas de réservation autonome. |
| Messages/STOP | Responsabilité NOVIA/GHL configurée par finalité ; GHL conversation/outbox après garde | Planity peut déjà envoyer ses rappels ; responsabilité déclarée et vérifiée avant tout envoi NOVIA/GHL | Idem | Pas de double confirmation ou rappel ; STOP promotionnel partagé/reconcilié, transactionnel strictement séparé. |
| Prestation/paiement | Statut GHL si validé par professionnelle ; preuve de paiement du prestataire | Saisie attestée/provenance ; aucun statut inféré d'un export | Idem | Réservé ≠ effectué ≠ encaissé. [Attribution](../docs/01_CORE/ATTRIBUTION_REVENUE.md). |
| Configuration | BusinessProfile NOVIA versionné ; projection des valeurs approuvées vers sous-compte GHL | BusinessProfile indique Planity et fraîcheur des imports | Idem | UNKNOWN/ESTIMATED ne deviennent pas VERIFIED par copie. |
| Audit/attribution | NOVIA garde décisions, rapprochements, période et preuve | NOVIA garde la provenance de chaque observation | Idem | Pas de double attribution d'un même RDV. |

## Trois parcours d'agenda

1. **GHL maître.** Réserver par GHL uniquement ; lire les [free slots](https://marketplace.gohighlevel.com/docs/ghl/calendars/calendars/index.html), revalider au moment d'écrire, recevoir les [webhooks RDV](https://marketplace.gohighlevel.com/docs/webhook/WebhookIntegrationGuide/), réconcilier par ID/horodatage. Un slot lu n'est pas une garantie de réservation : tester simultanéité et erreurs. Pas de second scheduler de rappels NOVIA actif.
2. **Planity maître.** Le [module de réservation officiel](https://support.planity.com/hc/fr/articles/28139067834386) peut orienter les clientes vers Planity, sans API de données prouvée. L'[export détaillé](https://support.planity.com/hc/fr/articles/36791937129746) est un instantané envoyé à l'adresse de facturation après activation support ; les [notifications](https://support.planity.com/hc/fr/articles/28017274711058) sont des signaux partiels. NOVIA/GHL n'en déduit pas de slot libre, n'envoie pas de rappel W02 concurrent et exige un contrôle humain pour les actions dépendant du RDV.
3. **Autre agenda.** Même fail-closed que Planity jusqu'à API/contrat, couverture des événements, ID stable et délai prouvés. L'import manuel initial peut réduire la ressaisie, mais les changements exigent une mise à jour régulière ; absence d'un RDV dans un export ≠ annulation.

## Réconciliation proposée

Planity/GHL/autre → adaptateur autorisé → artefact/provenance/horodatage → normalisation → clé de dédoublonnage → file de différences → contrôle → lecture cockpit NOVIA. En cas de webhook en retard, doublon ou panne : garder le dernier état **avec sa fraîcheur**, demander une vérification, bloquer les actions qui exigent un état courant. Ne jamais écraser une déclaration VERIFIED par un événement de moindre confiance sans arbitrage. [Étude Planity](https://github.com/delkertz13-web/novia-growth-os/blob/research/planity-feasibility/app/NOVIA-PLANITY-FEASIBILITY-STUDY.md), [webhooks GHL](https://marketplace.gohighlevel.com/docs/webhook/WebhookIntegrationGuide/), [règles NOVIA](../docs/00_CONTEXT/NOVIA_RULES.md).
