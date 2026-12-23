# NOVIA — G1A — Matrice de qualification avant activation

**Fixtures entièrement synthétiques, zéro appel GHL.** Le banc [simulateur](src/ghlFirst/simulator.ts)/[tests](src/ghlFirst/simulator.test.ts) vérifie un contrat de préparation. `PASS SIMULÉ` signifie que notre invariant local tient ; cela ne valide ni GHL, ni son API, ni la persistance serveur, ni un SMS. Les tests E2 restent la référence métier locale, pas une preuve de migration. La preuve attendue G1B est à produire sur deux locations synthétiques **après** autorisation d'activation.

| Scénario | Preuve G1A | Vérification impérative G1B |
|---|---|---|
| Deux établissements et rôles | Test `tenant/location`, lecteur refusé en écriture ; `PASS SIMULÉ` | Scopes, ID location et RLS avec deux vrais sous-comptes de test. |
| Mapping CRM/agenda, fraîcheur | IDs GHL de fixture conservés, `fresh/stale` explicite ; `PASS SIMULÉ` | Forme/référence des champs, pagination, fuseau, statuts et retard des webhooks. |
| Un message par initiative | Clé d'intention retourne la même proposition ; aucun transport ; `PASS SIMULÉ` | Re-entry GHL, workflow action et délivrance, doublons cross-trigger. |
| STOP, retrait, main humaine | STOP/humain annulent les propositions et bloquent la suivante ; `PASS SIMULÉ` pour STOP/humain | Arrêt des attentes GHL déjà planifiées, retrait canal/finalité, réponse entrante et état « DND ». |
| Report/annulation | Report de l'heure ou annulation annule le rappel lié ; événement tardif ignoré ; `PASS SIMULÉ` | Report créant un nouvel ID, annulation proche de l'échéance, ancien rappel GHL réellement retiré. |
| Absence attestée | Aucune action ne lit seulement l'heure ; état `no_show` vient d'un événement vérifié ; `PASS STRUCTUREL` | Source/auteur de l'attestation, correction Présente et déclencheur W04 natif. |
| Double réservation | Une seule réservation de fixture par créneau ; cache périmé/externe bloqué ; `PASS SIMULÉ` | Verrouillage/concurrence du calendrier GHL sous deux réservations simultanées ; Planity reste contrôle humain. |
| Webhook rejoué/retardé/signature | `eventId` doublon, version ancienne et entrée `signatureValid=false` rejetés ; `PASS SIMULÉ` | Vérification cryptographique réelle, corps brut, latence, ordre, retry/accusé durable. |
| Timeout puis retry | État `needs_review` jusqu'à observation externe ; `PASS SIMULÉ` | Rapprochement par ID/source/temps avant POST ; créneaux et messages sans double effet. |
| Potentiel/réservé/confirmé | Deux opportunités du même RDV perdu = potentiel 70 une fois ; RDV réservé 80 et réalisé avec preuve 60 restent distincts, période/source affichées ; `PASS SIMULÉ` | Attribution et preuve de paiement, périodes et provenance sur données GHL ; éviter les doubles comptes entre W03/W12. |
| Démo isolée | Simulateur non importé dans l'application ; aucun client réseau ; replays E2 historiques documentés ; `PRÉSERVÉ, NON REJOUÉ G1A` | Rejouer sept étapes, reset et KPI après branchement réel. |
| Satisfaction 1–10 | Score entier lié à prestation attestée, un seul par RDV, note absente non fabriquée ; `PASS SIMULÉ` | SMS/enquête GHL, réponse libre ou formulaire, date, identité, mapping RDV, opt-out, relance. |
| Insatisfaction | Note ≤6 crée alerte interne unique ; `PASS SIMULÉ` | Tâche/notification et résolution humaine dans GHL/cockpit. |
| Google répétition, clic, dépôt | Historique inconnu bloque, cooldown 90 j **fictif**, états `prévu`/`envoyé`/`cliqué`/`déposé vérifié` distincts ; clic ≠ dépôt, preuve exigée ; `PASS SIMULÉ` | Cadence approuvée, livraison réelle, avis connecté, rapprochement contact fiable ou `UNKNOWN`. |
| Parcours historique 7–10 | Politique bloquée explicitement par le banc ; `PASS SIMULÉ` | Ne jamais publier la sélection par note ; revue de conformité avant variante neutre. |
| Parrainage indépendant | Récompense exige preuve de parrainage, pas d'avis ; idempotence ; `PASS SIMULÉ` | Règlement/offre, consentement filleul, fraude et comptabilité. |
| 401/403/429/panne | Classification fail-closed testée, sans client HTTP ; `PASS SIMULÉ` pour la politique | Tests d'erreurs GHL, rate limit, reconnection, secret rotation et file durable. |

**Limite importante :** les seuils de 5 min et 90 jours sont des **paramètres de fixture**, pas des politiques commerciales approuvées. Le banc n'intègre pas un serveur ni PostgreSQL ; son contrôle de concurrence séquentiel ne prouve aucun verrou distribué. Les tests d'isolation/finances/STOP de la suite E2 doivent être rejoués sur la tête G1A si l'environnement le permet ; leurs résultats passés ne deviennent pas des résultats G1A.
