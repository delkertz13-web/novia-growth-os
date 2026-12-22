# NOVIA — Lot E2 : matrice de couverture

22 décembre 2026. Base E1 `92caf06cebebc87baf90bfa181ba7e3fef149d4a` ; branche `sales/lot-e2-recovery-smartfill`. Cette matrice concerne uniquement l’application locale et des données synthétiques. Le contrat décidé avant codage est dans `NOVIA-LOT-E2-AUDIT.md`.

| Exigence | État | Preuve et limite |
|---|---|---|
| Moteur unique, W01–W04 et W12 historiques | Satisfaite | `src/engine/orchestration.ts`, `growth.ts`, `cadence.ts` ; aucun nouveau moteur, ordonnanceur ou provider. La démo historique conserve ses KPI et son reset. |
| Annulation et absence attestées | Satisfaite | `recordOutcome`, `applyValidation` ; l’absence avant l’heure et l’inférence par l’horloge sont refusées. Tests PG existants et E2. |
| Recovery : source, motif, statut, échéance, décision | Satisfaite | RDV et historique, `WorkflowRun.recoveryControl`, échéances `expectedJobs`, vue `/pro/recuperations`. Le motif de l’annulation dépend de la déclaration source existante ; aucun motif libre nouveau n’est inventé. |
| Recovery : pause, reprise explicite, refus, clôture | Satisfaite | Commande `RecoveryControlled`, journal et version persistants ; rendre simplement la main n’active plus W03/W04 dans le pilote. Reprise relit les gardes. |
| W03/W04 : déclenchement, échéance et outbox | Satisfaite dans le pilote local | Exigences de responsabilité, consentement, STOP, plage et modèle relus ; pause si blocage durable, plafond glissant recontrôlé. Les décisions `shadow` ne sont pas des envois. |
| W01 et cadence commune | Satisfaite pour les décisions marketing SMS locales | Priorité Recovery > W01 > W12, une décision sur 24 h par contact, SMS et finalité marketing ; W02 transactionnel distinct. W12 ne crée aucun message. Les préférences avancées D restent préparatoires. |
| SmartFill : sélection, attente, refus, expiration, acceptation | Satisfaite localement | `SmartFillPrepared/Activated/Declined/Accepted/Due`, métadonnées versionnées, tâche persistante, vue pilote. Plusieurs candidates ; sélection/attente ne marquent jamais « contactée ». Aucun transport W12. |
| Candidates : liste d’attente, consentement, exclusions, priorité | Satisfaite dans la politique conservatrice E2 | Attente déclarée pour prestation/jour/moment, pas de RDV actif, STOP, preuve marketing, responsabilité, autre suivi, plafond. Le classement stable est par date d’entrée puis identifiant. Le retour conseillé sans inscription en attente n’ouvre pas une proposition E2. |
| Agenda NOVIA vérifié | Satisfaite | Calcul `prospectSlots`, contrôle de durée et d’occupation avant sélection, attente et réservation, sous le verrou transactionnel entreprise. |
| Agenda externe/Planity/manual | Satisfaite avec dépendance humaine | Référence et contrôle explicite à la sélection, nouvelle vérification et référence de réservation réellement obtenue à l’acceptation. Aucune disponibilité temps réel ni écriture chez Planity. |
| Concurrence et idempotence | Satisfaite dans les scénarios testés | Version attendue, verrou PG, une gagnante, autres propositions closes, référence externe dédoublonnée ; tests doubles acceptations, créneau occupé, réservation directe refusée, événement annulé rejoué, tâche rejouée/redémarrée. |
| STOP, retrait, main humaine, nouvelle réservation, correction, échéance | Satisfaite | Candidatures closes ou refusées, tâche annulée/terminée, W01/W03/W04 bloqués ; tests PG et unitaires. Les propositions d’une autre candidate restent indépendantes. |
| Réservation, prestation et revenu | Satisfaite | `createBooking` et `computeRevenue` existants ; réservation SmartFill attribuée une fois, pas de preuve de paiement créée ; potentiel dédoublonné par RDV source. La vue finance conserve sa période. |
| Isolation, rôles, audit, provenance | Satisfaite dans le banc local | Tables existantes avec RLS ; colonnes JSONB additives, acteur fixé côté serveur, commandes OWNER/PRO via API ; suite PG complète et navigateurs authentifiés. Aucune intégration réelle. |
| Export et anonymisation | Satisfaite pour les nouveaux champs | Export des opportunités liées, retrait des textes/références de proposition et clôture de la candidate à l’effacement. |
| TypeScript, builds et suite PG | Satisfaite | `qa/lot-e2/qualification/` : 354/354 tests, 33 fichiers, aucun ignoré ; builds démo/pilote/serveur. |
| Chrome/WebKit desktop/393/320 et replays | Satisfaite dans les contextes ciblés | E2 42 contrôles ; historique 80, B.1 65, C 72, D 120, E1 96. Résultats et captures `qa/lot-e2/`, archives FIOFIOLAS pour les nouveaux replays. Safari natif iPhone non revendiqué. |
| Transport, intégrations, cloud, paiement réel | Hors périmètre, bloqué | Aucune ressource payante, connexion Planity/GHL/Google ou transport ; profil de test et navigateur utilisent des données synthétiques. |

## Limites à garder visibles

La durée d’une démonstration prospect n’a pas été mesurée. La politique de contact W12 est volontairement limitée à la liste d’attente déclarée : ni messages automatiques, ni preuve de réception, ni acceptation entrante réelle. Sur un agenda externe, une déclaration humaine et une référence saisie ne certifient pas la disponibilité en temps réel ; NOVIA ne synchronise rien. La suite teste les cas ciblés, pas un volume de production ni un audit complet d’accessibilité ou de conformité d’exploitation.
