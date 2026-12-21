# NOVIA — Lot D : matrice des réglages

21 décembre 2026. **Enregistrable ne signifie pas opérationnel.** Aucun de ces réglages n’autorise un envoi ou une intégration réelle. « Vérifié » désigne la déclaration explicite d’un utilisateur habilité ; aucune vérification externe n’est effectuée.

## Réglages effectivement utilisés par le socle existant

| Réglage / mécanisme | Persistance et lecture réelle | Limites |
|---|---|---|
| Identité, contacts, adresse, fuseau | BusinessProfile P3, API, exigences et réponses approuvées existantes | Données manquantes conservées inconnues ; présence d’une valeur ≠ vérification |
| Prestations, prix, durée | Éditeur P3 réutilisé ; réservation NOVIA existante selon exigences | Aucun transfert d’agenda ni encaissement |
| Retour conseillé par prestation | `returnRecommendedAfterDays`, lu par `refillsDue` | Pas de séquence complète de fidélisation/réactivation |
| Horaires hebdomadaires, jours fermés, pauses | Contrat existant de disponibilité | Ne certifie pas la disponibilité d’un agenda externe |
| Délai/horizon/pas/battement, annulation et règles de messages | Contrats P3 existants ; plage horaire/délais effectivement lus | Ni quota multicanal partagé ni nouvelles situations de validation |
| Agenda unique : Planity / autre externe / manuel / NOVIA | `schedule.authority` ; exigences booking et cockpit | Seule NOVIA vérifiée peut satisfaire l’exigence d’agenda de réservation ; autres prérequis restent nécessaires |
| Rappels externes déjà actifs | `schedule.externalReminders` et garde historique conservée | Déclaration propriétaire, aucune interrogation externe |
| Responsabilités confirmation / rappel / modification | `setup.sections.responsibilities`, `requirementsFor` commun à moteur et readiness | Seule `novia` vérifiée satisfait la garde ; ne vaut pas autorisation d’envoi |
| Responsabilités Recovery annulation / absence / SmartFill | Même mécanisme partagé ; revérification des échéances existantes | SmartFill autonome toujours absent ; présélection et observation seulement |
| Textes et FAQ | Parcours P3 : versions, approbation explicite, historique et exigences | Brouillon non exploitable ; information inconnue → clarification/main humaine |
| Consentement et import | Registre existant ; aperçu/mapping/doublons/erreurs/provenance/confirmation CSV | Aucune autorisation marketing par import ; STOP conservé |
| Parcours autonome/accompagné, progression et reprise | `setup.journey`, 14 étapes, même profil ; API OWNER | Aucun rôle global ajouté ; PRO reste en lecture pour le profil |
| Blocs complémentaires, notes et niveaux de preuve | `setup` schéma 1, compteur de version, verrou/transaction/audit existants | Écriture périmée refusée ; note par bloc et métadonnées/audit du profil, pas de preuve externe |
| Synthèse et domaines | Lecture des exigences existantes, huit états distingués | Plafond READY_FOR_SHADOW ; aucun bouton d’activation réelle |

Les six responsabilités effectives sont `booking`, `reminder`, `change`, `recoveryCancellation`, `recoveryAbsence`, `smartfill`. Un ancien profil sans matrice ne les satisfait pas. La démo et les fixtures de tests déclarent explicitement leurs responsables ; leurs résultats historiques sont conservés sans retirer d’assertions.

## Préférences persistées, exploitation future

| Réglage | Ce que D réalise | Ce qui reste à développer / qualifier |
|---|---|---|
| Secteur, zone d’intervention, langue | Saisie, preuve, reprise, champs requis dans la synthèse | Adaptation métier complète et traduction automatique absentes ; la zone ne crée pas une adresse |
| Équipe, ressources, marque/logo | Notes préparatoires | Allocation multi-ressources, téléversement de logo et thème dynamique absents |
| Fermetures ponctuelles | Notes déclaratives | Exclusion automatique de dates absente ; utiliser les horaires hebdomadaires effectifs pour ces jours |
| Ton, canaux souhaités | Préférences enregistrées | Ne modifient pas les textes approuvés ; aucun transport connecté |
| Fréquence habituelle, anticipation de réservation, ressources et conditions par prestation | `ServiceConfig.preparation` optionnel, validé serveur | Exploitation par les futurs parcours E2/E3/E4 ; seul le retour conseillé existant est déjà calculé |
| Jours d’envoi, fréquence mensuelle, validations et reprises supplémentaires | Bloc communications ; champs explicitement préparatoires | Politique partagée E2 et plafond multicanal absents ; exclusions existantes conservées |
| Responsabilités notification d’annulation, satisfaction, prochain RDV, réactivation, avis, parrainage, campagnes | Sept déclarations, chacune avec preuve | Parcours E correspondants absents ; aucun nouveau message |
| Huit domaines souhaités | Souhait et état réel affichés séparément | Sélection ≠ activation ; disponibilité partielle ou manquante reste visible |
| Reputation A/B/C | Fiche existante / création à accompagner / sans fiche, liens HTTPS, vérification déclarée, métriques datées/sourcées, demande neutre, validation humaine, souhait de témoignages | E5 : récupération d’avis, réponses/publication, autorisations individuelles, éligibilité et accès Google à qualifier. Les liens ne sont pas certifiés officiels par D ; aucune promesse de classement |
| Parrainage | Récompenses/valeur/éligibilité/prestation effectuée/validité/limites/abus | E6 : codes, programme, contrôle réel de prestation/abus, attribution et récompenses. Aucune récompense déclenchée |
| Campagnes | Préférences concours/anniversaires/saisons/promotions/fréquence ; rejet d’une préférence imposant le marketing ou un avis Google | E7 : programme, règlement, inscriptions, tirage et campagnes absents. Préférence d’établissement ≠ consentement individuel |
| Témoignages | Souhait de publication seulement | Autorisation cliente distincte, révocable et preuve par publication à développer |
| Voice | Souhait optionnel et connaissances approuvées réutilisables | Démonstration scriptée uniquement ; téléphonie réelle non connectée |

Référence : `src/config/setup.ts` (champs/validation), `src/config/requirements.ts` (six gardes), `src/pilot/setupView.ts` (synthèse), `src/pilot/ui/Setup.tsx` et `Preparation.tsx` (parcours/éditeurs), `server/test/setup.test.ts` (preuve API/PostgreSQL/moteur).
