# NOVIA — Lot E2 : périmètre proposé, non démarré

22 décembre 2026. **Validation du propriétaire requise avant développement.** Ce document prépare la suite d’E1 ; aucun code E2 n’est livré ici. Budget proposé : 0 €, PostgreSQL et navigateurs locaux, données synthétiques, aucun transport, intégration, déploiement, fusion ou achat.

## Existant à préserver

- Moteur unique, intentions, transactions et verrou par établissement, RLS, audit, registre de consentement, STOP, contrôle humain, tâches persistantes et outbox.
- W02 confirmations/rappels/reports, W03 annulation et W04 absence attestée, reprises et attribution financière existantes. Une absence n’est jamais déduite de l’heure.
- E1 : pipeline prospect persistant, W01 promotionnel explicitement planifié et plafonné à une décision locale par demande ; responsabilité `followUp` distincte des confirmations, schéma2 compatible avec les profils D.
- SmartFill : sélection/exclusions et démonstration historique seulement ; les libellés, préférences D et réservations fictives ne constituent pas une orchestration autonome.
- Agenda de référence unique ; un export ou une déclaration Planity ne fournit aucune disponibilité en temps réel. Source initiale, réservation et revenu confirmé restent distincts.

## Travail proposé

1. Auditer les transitions et gardes W01–W04/SmartFill, les tâches en retard, la reprise après panne et le contrat de cadence partagé avant toute nouvelle cadence.
2. Achever l’orchestration **locale** SmartFill dans l’aiguillage existant : opportunité, candidates éligibles, proposition approuvée, attente, expiration, acceptation concurrente et clôture. Aucune liste de candidates ne doit déclencher un message réel.
3. Rendre les reprises/arrêts Recovery compréhensibles dans le cockpit, avec raison, source, délai et approbation. Ne pas réécrire les règles financières ou STOP sans justification et tests dédiés.
4. Spécifier les priorités entre W01, Recovery et SmartFill, les plafonds communs par contact et finalité, la responsabilité de chaque communication et l’arrêt des tâches obsolètes. Les préférences D ne deviennent pas actives par simple présence d’une valeur.
5. Définir les effets d’une réservation, d’un report, d’une annulation, d’un refus, de l’expiration, d’une main humaine, du retrait d’accord et de STOP. Toute reprise doit revérifier les préconditions ; aucune reprise silencieuse après opposition.
6. Définir le contrôle de disponibilité avant proposition et acceptation : agenda NOVIA vérifié → calcul et recheck atomique ; agenda externe/manuel → approbation et référence humaine, aucun faux temps réel ni écriture externe.
7. Ajouter les lectures et métriques utiles sans double attribution : opportunité estimée, rendez-vous réservé, prestation attestée et revenu confirmé sur preuve/déclaration conforme.

## Acceptation avant de déclarer E2 réalisé

| Situation | Résultat requis, sur PostgreSQL réel |
|---|---|
| Annulation/absence attestée et événement rejoué | Une seule séquence, historique et motifs conservés |
| Plusieurs candidates acceptent le même créneau | Un seul rendez-vous ; les autres propositions sont closes sans double attribution |
| Créneau devenu occupé ou données obsolètes | Recheck bloque, aucune réservation forcée |
| STOP, retrait d’accord, contrôle humain, responsabilité inconnue/externe | Aucune nouvelle communication ni reprise automatique ; garde avant décision et traitement de la file |
| Expiration, réservation ailleurs, refus, report | Arrêt des propositions et tâches devenues inutiles, audit |
| Panne et reprise de tâche/outbox | Rejeu idempotent, pas de message ou rendez-vous en double |
| W01/Recovery/SmartFill concurrents | Cadence et priorités définies, plafond commun prouvé |
| Deux établissements et OWNER/PRO | Isolation, permissions et provenance préservées |
| Métriques et démos existantes | Aucune confusion réservé/encaissé ; KPI et reset B.1 inchangés |

TypeScript, trois builds, suite complète sans tests ignorés sur PostgreSQL réel, Chrome/WebKit à 1440/393/320 px et replays historique/B.1/C/D/E1. Nouvelle branche depuis une tête E1 explicitement validée, nouvelle PR brouillon, rapport et preuves. Aucun entretien avec une professionnelle n’est une condition de développement.

## Hors périmètre

E3–E7, Voice réelle, connecteurs Planity/Google/GHL, formulaires publics réels, transports, paiements et cloud. La qualification d’un prestataire et de ses accès/coûts sera une étape séparée. STOP avant démarrage E2 tant que sa validation n’est pas donnée.
