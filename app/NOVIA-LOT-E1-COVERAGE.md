# NOVIA — Matrice de couverture E1

22 décembre 2026. Base D `fd1d17a158598bf6c705439ac62d56e420c8edc9`. Le contrat avant codage est conservé dans `NOVIA-LOT-E1-AUDIT.md`. Cette matrice concerne uniquement le produit local synthétique ; aucun statut ci-dessous ne signifie service réel activé.

| Exigence | État livré | Code / preuve |
|---|---|---|
| Audit préalable W01, réservation, FAQ, consentement, responsabilités et attribution | Satisfaite | Audit existant/manquant/risque/acceptation et spécification W01 avant développement |
| Pipeline reçu → à clarifier → qualifié → proposition → attente → converti/clos | Satisfaite | `src/engine/acquisition.ts`, intentions `Prospect*`, `server/test/acquisition.test.ts` ; transitions persistantes et refus des états incohérents |
| Auteur, date, provenance et justification | Satisfaite | Historique versionné ; `actorRef` imposé par le serveur authentifié, pas par le navigateur ; test de falsification refusée |
| Capture privée téléphone/message/autre | Satisfaite | `/pro/demandes`, `src/pilot/ui/Acquisition.tsx`, API autorisée OWNER/PRO ; aucun formulaire public |
| Coordonnées minimales, source, prestation, contraintes, informations manquantes | Satisfaite | Noms facultatifs ; téléphone ou e-mail requis ; source initiale non éditable ; clarification distincte et justifiée |
| Dédoublonnage prudent et idempotence | Satisfaite dans le périmètre défini | Clé durable, empreinte normalisée et alias ; coordonnées/identité discordantes refusées ; tests de réémission et concurrence. Pas de rapprochement flou ni fusion automatique ambiguë |
| Aucun consentement implicite | Satisfaite | Nouveau contact sans accords transactionnel/marketing ; STOP conservé sur contact existant ; tests PG et navigateurs |
| File : demande, origine, qualification, manquant, prochaine action, contrôle, délai, historique/résultat | Satisfaite | File et fiche persistantes ; échéance réelle W01 ou « non planifiée », suggestion selon l’étape ; aucune date de relance inventée |
| Prestations/prix/horaires/FAQ vérifiés ; sensible/inconnu vers l’humain | Satisfaite | `src/core/prospects.ts`, triage existant ; tests PG de FAQ non approuvée/profil incomplet/sensible et tests unitaires prix estimé |
| Agenda NOVIA vérifié : calcul puis recheck | Satisfaite | Contrats `availableSlots`/`isSlotFree`/`createBooking` existants ; délai, horizon, pas, pauses et battement déclarés ; test créneau pris avant confirmation |
| Agenda externe/manuel : contrôle humain et référence | Satisfaite | Vérification à la proposition puis à la conversion ; aucune liste de disponibilités externes ; test PG et parcours navigateur |
| Rattachement stable, doubles réservations/conversions | Satisfaite | Lien RDV unique, référence externe unique, version attendue, verrou par établissement et contraintes SQL ; tests de conversions/actions concurrentes et deux prospects sur un créneau |
| Refus, abandon, doublon et réservation ailleurs | Satisfaite | Clôtures explicites, historique, arrêt du suivi, aucun revenu/RDV inventé pour « ailleurs » ; tests PG |
| W01 spécifié avant codage | Satisfaite | Audit : déclencheur humain, délai vérifié, finalité promotionnelle, accords, responsabilité, suspension/reprise/arrêt/STOP |
| Responsabilité propre et compatible | Satisfaite | Schéma2 `followUp` ; ancien schéma1 lu avec nouvelle ligne inconnue ; ancien éditeur à 13 lignes conserve la valeur actuelle ; tests de migration logique et mise à jour API |
| W01 bloque si responsabilité inconnue/externe/désactivée | Satisfaite | Garde commune au départ, à l’échéance et avant traitement en file ; `requirementsFor` et `prospectFollowUpBlock` |
| W01 persistant/idempotent et reprise explicite | Satisfaite, une relance locale maximum par demande | `SequenceStepDue`, séquence et outbox existantes ; génération d’échéance pour reprise explicite ; tests échéance rejouée, interruption, reprise, plafond et modèle remplacé |
| STOP, main humaine, accord retiré | Satisfaite | Arrêt/suspension moteur, pas de réarmement quand l’humain rend la main ou après simple réinscription ; STOP entre décision et traitement bloque, zéro tentative provider |
| Demandes, qualification, proposition, RDV, prestation et revenu | Satisfaite | `prospectMetrics`, cohorte de réception et résultats observés datés ; RDV liés uniques ; présence attestée et `computeRevenue` existants, sans formule parallèle |
| Attribution et sources | Satisfaite | Source initiale conservée ; nouveau RDV direct par défaut, pas d’attribution NOVIA automatique ; aucune comparaison de périodes ni taux inventé |
| RLS/isolation/OWNER-PRO/audit | Satisfaite | Migration additive `0004_acquisition.sql`, RLS forcée sur les deux nouvelles tables ; tests PG deux établissements, permissions et provenance |
| Export/anonymisation | Satisfaite | Export prospect et suppression des textes/empreintes/références via le mécanisme existant ; test PG de reprise dans une seconde session puis anonymisation |
| Moteur unique, auth/providers/démo-pilote préservés | Satisfaite | Aiguillage et transaction existants, aucun nouvel ordonnanceur ni provider ; replays et tests complets |
| TypeScript, trois builds, suite PG complète | Satisfaite | `qa/lot-e1/qualification-confirmed/` : 343/343 tests, 31 fichiers, aucun ignoré ; Node24 et PostgreSQL16 réels |
| Chrome/WebKit desktop393/320 et replays B.1/C/D | Satisfaite dans le périmètre ciblé | `qa/lot-e1/README.md` et résultats JSON/captures ; qualification ciblée, pas un audit d’accessibilité exhaustif |
| Branche dédiée depuis D, PR brouillon cible D, préservation des branches | Satisfaite, PR #12 en brouillon cible D | Aucune fusion ; conservation A/B/C/D/P3.5/Planity vérifiée avant publication |
| Budget, données et arrêt | Satisfaite | 0 € engagé ; données synthétiques, aucune connexion à un compte client ou service réel ; E2 proposé uniquement dans `NOVIA-LOT-E2-SCOPE.md` |

## Correspondance des douze scénarios d’acceptation PostgreSQL

Tous se trouvent dans `server/test/acquisition.test.ts` et sont inclus dans la suite complète, sans remplacer les tests préexistants.

| N° | Scénario demandé | Vérification réelle |
|---|---|---|
| 1 | Demande → clarification → qualification → proposition → réservation | États, auteur/date/provenance, source, identifiant RDV et aucun revenu/accord créé |
| 2 | Doublon/réémission | Captures concurrentes, alias, même clé rejouée, collision de clé refusée, identité discordante refusée |
| 3 | Deux actions concurrentes | Version périmée refusée, conversion répétée idempotente et un seul RDV sous concurrence |
| 4 | Profil incomplet/FAQ non approuvée | Qualification refusée, sensible prioritaire, aucun contenu inventé |
| 5 | Agenda externe non vérifié | Contrôle humain/ref exigés aux deux étapes ; agenda NOVIA testé séparément |
| 6 | STOP avant/après qualification | Opposition conservée malgré qualification ou nouvel accord ; arrêt après planification et blocage avant traitement |
| 7 | Main humaine/refus | Suspension, aucune reprise automatique, clôtures sans réservation |
| 8 | Responsabilité inconnue/externe | Relance impossible au départ, relecture à l’échéance ; schéma1 ne reçoit aucun accord implicite |
| 9 | Réservation ailleurs | Clôture sans créer de rendez-vous local ni revenu |
| 10 | Deux établissements/rôles | RLS et API 403, PRO opérationnel sans droits de configuration OWNER, auteur non falsifiable |
| 11 | Métriques sans double comptage | RDV unique puis présence/paiement séparés, cohorte et sources conservées |
| 12 | Rechargement/reprise | Nouvelle session authentifiée relit la demande et son historique, export/anonymisation testés |

## Écarts et limites assumés

Les communications et propositions sont locales ; seule leur décision est réellement enregistrée. W01 est volontairement plafonné à une relance par demande et ne constitue pas la cadence partagée E2. L’agenda externe nécessite toujours une saisie et une vérification humaine. La réponse affichée provient d’une FAQ approuvée, pas d’un générateur autonome. Les brouillons non enregistrés ne sont pas sauvegardés automatiquement au départ de la page ; une erreur réseau conserve la saisie tant que la page reste ouverte. La qualification ne couvre ni gros volumes, ni Safari natif E1, ni exploitation cloud, ni conformité d’une mise en service réelle.
