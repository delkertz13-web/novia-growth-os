# NOVIA — Couverture des workflows W01 à W12

Revue du 17/12/2026. Cette matrice distingue les preuves du code des intentions historiques. Pour W05 à W11, aucun contrat canonique complet n'a été retrouvé dans le dépôt ; les intitulés métier sont des regroupements de travail, pas des fonctionnalités déclarées existantes.

| ID | Objectif métier | Moteur réel | Interface réelle | Démo | Tests | Externe | Travail restant | Importance |
|---|---|---|---|---|---|---|---|---|
| W01 | Convertir/suivre une nouvelle demande ou un prospect | PARTIALLY IMPLEMENTED : garde et déduplication `evaluateW01FollowUp`, pas de séquence produit complète dans l'orchestration principale | MISSING comme parcours commercial autonome | PARTIALLY IMPLEMENTED : réservation cliente, pas de suivi prospect complet | Tests de garde et déduplication | Source de demande/CRM éventuelle | Définir événement, délai, consentement et écran avant d'en faire une promesse | Haute |
| W02 | Confirmation, rappel et report de rendez-vous | IMPLEMENTED AND TESTED dans moteur, scheduling, idempotence et API ; aucun transport réel | READY techniquement : agenda, validation, timeline, revenus | READY : réservation, confirmation et rappels simulés | Couverture core/engine/domain/P3 | Agenda et canal réel si activés | Qualifier agenda de référence et canaux | Haute |
| W03 | Récupérer une annulation | IMPLEMENTED AND TESTED : run, gardes, arrêt, recheck, attribution | READY : actions, NOVIA, fiche et timeline | READY : annulation → suivi → nouveau RDV simulé | Core/domain/consistency/scenario | Canal réel et données agenda | UX commerciale plus courte | Haute |
| W04 | Récupérer une absence/no-show | IMPLEMENTED AND TESTED : run, gardes, STOP, reprise humaine, idempotence | READY : validation, suivi, fiche et timeline | READY : absence → récupération simulée | Core/domain/engine/P3 | Canal réel et données agenda | UX commerciale plus courte | Haute |
| W05 | Attester présence, prestation et paiement | PARTIALLY IMPLEMENTED : validation `present/showed` et paiement déclaré ; W05 n'est pas un workflow orchestré autonome | PARTIALLY IMPLEMENTED : validation et bouton de paiement sur RDV | READY partiel : scénario de paiement fictif | Tests de validation, revenu et cohérence | Prestataire de paiement si preuve externe | Définir fin de prestation et règles de confirmation | Haute |
| W06 | Satisfaction après prestation | MISSING comme orchestration ; trace de satisfaction dans timeline seulement | MISSING : pas d'action ou collecte dédiée | DEMO ONLY : libellé de demande d'avis future dans la timeline | Tests de timeline limités | Canal d'avis réel | Définir moment, consentement, réponse et reprise humaine ; Lot E | Moyenne |
| W07 | Fidélisation et prochain rendez-vous | PARTIALLY IMPLEMENTED : retour recommandé/refills et réglage `rebooking`, pas de séquence complète | PARTIALLY IMPLEMENTED : « remplissages à prévoir » et fiche cliente | PARTIALLY IMPLEMENTED : clientes et retour conseillé | Tests de `refillsDue`, récurrence et domaine | Agenda réel pour réserver | Définir déclenchement, offre, consentement et attribution | Haute |
| W08 | Réactiver une cliente inactive | PARTIALLY IMPLEMENTED : attribution `reactivation` et segments/types ; aucune orchestration dédiée | MISSING comme action de réactivation | DEMO ONLY au mieux via données historiques, pas de scénario autonome | Pas de couverture d'un flux W08 complet | Canal réel et consentement marketing | Définir inactivité, message, plafonds, STOP et mesure ; Lot E | Haute |
| W09 | Avis et réputation | MISSING : réglage `reviews` existe mais est « bientôt » et désactivé | MISSING | MISSING comme scène autonome | Test confirme que l'activation n'est pas disponible | Google/plateforme d'avis et canal réel | Définir demande honnête, absence de manipulation et preuve ; Lot E | Moyenne |
| W10 | Parrainage | MISSING : types/attribution `referral` et données seed ne constituent pas un workflow | MISSING | DEMO ONLY via historique/attribution, sans déclenchement | Pas de flux W10 complet | Canal, consentement et éventuellement lien de parrainage | Définir invitation, attribution, consentement et anti-abus ; Lot E | Moyenne |
| W11 | Conversion des demandes entrantes | PARTIALLY IMPLEMENTED : triage/FAQ et réservation cliente, pas de pipeline prospect complet | PARTIALLY IMPLEMENTED : espace cliente, Messages, FAQ | READY partiel : réservation web fictive | Tests booking/triage/FAQ | Source réelle (site, téléphone, Planity, GHL) | Définir capture, qualification, suivi et attribution | Haute |
| W12 | Remplir un créneau libéré / SmartFill | DEMO ONLY / PARTIALLY IMPLEMENTED : funnel et règles d'éligibilité ; commentaire moteur : W12 à concevoir | READY pour prévisualisation et décision manuelle ; aucune action réelle | READY pour démo : funnel, exclusions, réservation simulée | Tests SmartFill, STOP, consentement, attribution | Agenda + canal réel | Concevoir l'orchestration réelle et sa preuve ; ne pas la présenter comme active | Haute |

## Lecture commerciale

Les promesses actuelles les plus solides sont W02, W03, W04, le contrôle humain, les garde-fous STOP/consentement et la mesure des niveaux financiers. W06, W08, W09 et W10 doivent rester des piliers de positionnement et des axes de feuille de route, pas des automatismes déjà vendus. W01, W07, W11 et W12 nécessitent une formulation prudente car une partie de la logique existe sans constituer un workflow complet de production.

Un seed, une attribution, un bouton, un réglage ou une interface de prévisualisation ne suffit pas à classer un workflow comme implémenté.

## Responsabilité des communications — configuration D par établissement

Actualisation du 21 décembre 2026 : D conserve `schedule.authority` et `schedule.externalReminders`, et ajoute `BusinessProfile.setup.sections.responsibilities`, versionné et persisté. Les treize lignes proposent NOVIA / prestataire externe / professionnelle / désactivée / à vérifier. Seule NOVIA vérifiée satisfait la garde des capacités existantes ; les lignes futures n’ont pas de moteur. Cette matrice ne prouve pas que le prestataire respecte sa responsabilité déclarée et ne constitue aucune synchronisation.

| Communication/action | Source actuelle | État livré D et limite |
|---|---|---|
| Confirmation de réservation | Déclaration de responsabilité | Garde partagée W02.confirmation, relue par le moteur |
| Rappel J-1 / H-2 | Déclaration + `externalReminders` existant | Deux conditions conservées ; une responsabilité inconnue ou des rappels externes bloquent NOVIA |
| Report | Déclaration de responsabilité | Garde partagée W02.reschedule ; aucun événement externe acquis automatiquement |
| Notification d’annulation | Déclaration de responsabilité | Préparatoire ; aucun nouveau flux d’envoi développé |
| Recovery annulation / absence | Deux responsabilités distinctes | Gardes W03/W04 effectives au départ et à l’échéance ; STOP et contrôle humain restent prioritaires |
| SmartFill | Responsabilité propre | Garde effective de présélection ; orchestration autonome toujours manquante |
| Satisfaction / avis / prochain RDV | Trois déclarations distinctes | Préparatoire ; parcours complets manquants |
| Réactivation / parrainage / campagnes | Trois déclarations distinctes | Préparatoire ; plafond partagé et parcours manquants |
| Création/modification d'un RDV | Agenda de référence unique | En mode Planity observé, aucune disponibilité calculée ni écriture réelle Planity |

Les huit domaines et les critères E1–E7 sont détaillés dans `NOVIA-SALES-READY-ROADMAP.md`. L'absence de double saisie reste une cible à qualifier : l'étude Planity locale `67a0e39` n'est pas un connecteur.
