# NOVIA — Roadmap Sales-Ready

Consolidation documentaire du 18 décembre 2026, actualisée par B.1/C/D puis E1 le 22 décembre 2026. E1 ajoute le parcours prospect local au moteur partagé ; E2–E7 restent hors développement. Le développement local ne dépend pas d'un entretien avec une amie ou une professionnelle.

## Conditions de passage

| Statut | Critère |
|---|---|
| DEMO READY | Parcours fictif, déterministe, resettable et vérifié dans les navigateurs disponibles |
| SALES READY | Promesse, démonstration de 10–15 min, offre et limites compréhensibles par une inconnue ; parcours commercial complet vérifié |
| PILOT READY | Profil, accès, données, procédures et infrastructure du pilote qualifiés séparément |
| LIVE READY | Intégrations autorisées, canaux, sécurité, contrats, support, sauvegardes et arrêt prouvés |

Le Lot B.1 complète la présentation commerciale locale : point d'entrée dédié, sept scènes, avant/après, STOP entrant, contrôle humain, vision, retour/sortie/reset. Son statut est IMPLEMENTED AND TESTED dans le périmètre fictif vérifié ; les preuves courantes sont dans `qa/lot-b1/`. La durée prévue de 10–15 minutes n'a pas été mesurée avec une prospecte. DEMO READY ne vaut pas disponibilité de tous les workflows, PILOT READY ou LIVE READY.

Statuts des fonctionnalités : **IMPLEMENTED AND TESTED** (logique locale prouvée), **PARTIALLY IMPLEMENTED**, **DEMO ONLY**, **MISSING**, **BLOCKED BY EXTERNAL INTEGRATION**. Une capacité peut avoir un moteur local testé et un canal externe bloqué.

## Lots conservés

- **A — Offre et modèle économique :** fond validé, commit `17ded03`, PR #8 documentaire ouverte ; aucune fusion automatique. Prix hypothétiques inchangés.
- **B / B.1 — SALES DEMO MODE :** base `17ded03`, commit initial `ec4b31e`, qualification précédente `2a18fe2`, puis clôture fonctionnelle sur la même branche et PR #9. Mode `/presenter`, avant/après et STOP entrant réalisés ; historique préservé. Voir `NOVIA-LOT-B-REPORT.md` et les preuves B.1.
- **C — Cockpit et expérience professionnelle :** réalisé et testé localement sur la base B `e854489` ; priorités, raisons/sources, contrôle humain, résultats par niveau/période, agenda et panneaux accessibles. Qualification Chrome/WebKit à 1440/393/320 px et parcours ciblé Safari natif iPhone 16 ; défilement de l’accueil confirmé manuellement par le propriétaire. Rapport `NOVIA-LOT-C-REPORT.md` ; aucune nouvelle capacité E ou intégration réelle.
- **D — Onboarding professionnel :** réalisé localement depuis `27b27d1` sur `sales/lot-d-onboarding`. Parcours autonome/accompagné de 14 étapes, configuration persistante versionnée, quatre agendas, matrice de 13 responsabilités dont six gardes effectives, préférences E explicitement préparatoires, import/FAQ/textes P3 réutilisés et plafond observation. Voir `NOVIA-LOT-D-REPORT.md` et `NOVIA-LOT-D-SETTINGS-MATRIX.md` pour les preuves et limites, notamment Safari natif. Aucun passage automatique en service réel.
- **E — Workflows de croissance :** E1 livré en local sur la base D `fd1d17a` ; sous-lots suivants proposés ci-dessous. Socle propriétaire partagé, aucun moteur indépendant par domaine.
- **F — Commercialisation et mise en service :** proposition, contrat, support, incidents, export/arrêt, coûts vérifiés et critères d'acceptation avant un établissement réel.
- **P3.5 / P4 :** cloud PENDING, sans dépense ; intégrations réelles soumises à qualification/validation explicites.

## Huit domaines et architecture commune

| Domaine de travail | Sous-lot | État réel |
|---|---|---|
| Acquire | E1 | IMPLEMENTED AND TESTED localement : capture privée, pipeline persistant, qualification, réservation liée et W01 shadow ; collecte/transports réels bloqués |
| Recovery | E2 | IMPLEMENTED AND TESTED localement ; transports réels bloqués |
| SmartFill | E2 | Règles testées, résultat DEMO ONLY ; orchestration autonome MISSING |
| Retention | E3 / E4 | PARTIALLY IMPLEMENTED : retour conseillé ; séquences MISSING |
| Reputation | E5 | MISSING ; intégration Google non qualifiée |
| Referral | E6 | MISSING ; sources d'attribution fictives seulement |
| Campaigns | E7 | MISSING |
| Voice | Option transversale | DEMO ONLY ; téléphonie réelle bloquée |

Le moteur `src/engine` conserve événements, gardes, orchestration, idempotence et journal. Consentement, STOP, contrôle humain, profil, règles d'envoi et attribution sont partagés. Tout nouveau flux doit s'appuyer sur ce socle avec contrats versionnés et tests ; pas de copie parallèle du moteur. L'agenda de référence reste unique ; les responsabilités de communication sont qualifiées par établissement.

## E1 — Acquisition et conversion

- **Existant :** parcours privé `/pro/demandes`, capture idempotente et dédoublonnage prudent, qualification/FAQ vérifiées, proposition revue puis réservation liée, clôtures, métriques de cohorte et W01 promotionnel à planification explicite. Même moteur, échéances et PostgreSQL/RLS ; IMPLEMENTED AND TESTED dans le périmètre synthétique local. Voir `NOVIA-LOT-E1-REPORT.md`.
- **Manquant :** collecte externe autorisée, transports réels, synchronisation d’agenda, exploitation à grande échelle et qualification d’un établissement réel. W01 E1 est plafonné à une relance locale par demande ; aucune cadence multicanal E2.
- **Dépendances :** profil, source de demande, consentement par finalité, agenda faisant autorité et événements.
- **Acceptation :** demande synthétique → qualification → proposition → réservation ; source unique conservée ; doublon ignoré ; STOP/main humaine bloque la relance ; source d'agenda non fiable interdit les disponibilités inventées.
- **Gratuit en local :** contrats, formulaires fictifs, pipeline, événements et tests ; collecte réelle et transports restent BLOCKED BY EXTERNAL INTEGRATION.

## E2 — Relances, Recovery et SmartFill

- **Existant :** W02–W04, échéances, STOP, contrôle humain, idempotence et attribution IMPLEMENTED AND TESTED ; filtrage SmartFill testé, acceptation DEMO ONLY.
- **Manquant :** orchestration SmartFill autonome, concurrence entre candidats, expiration, reprise sur panne et exploitation des préférences de jours/quotas partagés. D enregistre la matrice complète ; E1 porte à sept les capacités avec garde de responsabilité effective, dont le suivi prospect distinct (schéma2, quatorze lignes). Les préférences avancées E2 ne constituent pas une orchestration livrée. PARTIALLY IMPLEMENTED.
- **Dépendances :** agenda fiable, paramètres par communication, fraîcheur et identifiants de source ; transports réels séparés.
- **Acceptation :** annulation/absence → une seule séquence ; revérification avant chaque action ; aucun envoi si l'agenda s'en charge ; une seule réservation même avec acceptations concurrentes ; arrêt sur report, réservation, STOP, main humaine ou expiration ; réservation jamais confondue avec CA confirmé.
- **Gratuit en local :** orchestrateur partagé, simulations d'événements concurrents, décisions et tests PostgreSQL ; aucun scraping Planity.

## E3 — Satisfaction et fidélisation

- **Existant :** `refillsDue`, retour conseillé, fiches et réglage `rebooking` ; PARTIALLY IMPLEMENTED. Une trace de timeline ne vaut pas collecte.
- **Manquant :** demande après prestation, réponse, alerte insatisfaction, prochain rendez-vous, suivi et mesure ; MISSING comme parcours complet.
- **Dépendances :** prestation attestée, consentement/finalité, modèles approuvés et cadence partagée.
- **Acceptation :** une demande par prestation éligible ; aucune satisfaction inventée ; réponse authentique conservée ; contrôle humain si attention requise ; suggestion de rendez-vous avec disponibilité qualifiée ; indicateurs séparés des revenus confirmés.
- **Gratuit en local :** formulaires, journaux, file de contrôle, règles et fixtures ; transport externe bloqué.

## E4 — Réactivation

- **Existant :** segments et source `reactivation` ; PARTIALLY IMPLEMENTED au niveau du modèle seulement.
- **Manquant :** seuil d'inactivité, séquence dédiée, plafonds, exclusions et mesure de conversion ; MISSING.
- **Dépendances :** dernière prestation fiable, aucune réservation future, consentement marketing et politique d'envoi commune.
- **Acceptation :** cohorte synthétique explicable ; exclure STOP, main humaine, réservation future et absence de consentement ; un traitement par fenêtre ; STOP immédiat à toute étape ; attribution dans une fenêtre définie, sans double comptage ni causalité prétendue.
- **Gratuit en local :** segmentation, prévisualisation, workflow, contrôle et tests ; communication réelle bloquée.

## E5 — Reputation, avis Google authentiques et visibilité locale

- **Existant :** réglage avis désactivé et mentions de timeline ; flux MISSING. Aucune API Google active.
- **Manquant :** trois parcours A/B/C, collecte authentique, nouveaux avis, volume/note, réponses assistées validées, alertes, thèmes récurrents, indicateurs accessibles, témoignages et publication autorisée.
- **Configurations :** A : fiche Google vérifiée et accès autorisé à qualifier ; B : accompagnement à la création/vérification si éligible, aucune promesse de validation par Google ; C : satisfaction/témoignages internes et autorisation distincte pour publier sur le site. Une fiche Google n'est pas obligatoire.
- **Dépendances :** prestation attestée, accès propriétaire et API documentés si utilisés, autorisations de publication, conservation et canaux qualifiés. Aucun accès Google n'est présumé.
- **Acceptation :** même politique de demande quelle que soit la satisfaction ; refus des faux avis, avis écrits au nom d'une cliente, récompenses contre avis et promesses de classement ; toute réponse assistée exige validation humaine ; indicateurs datés/sourcés, aucune causalité SEO inventée ; témoignage publié seulement après autorisation révocable ; parcours C viable sans Google.
- **Gratuit en local :** états A/B/C, enquête neutre, preuves d'autorisation, brouillons, tableaux et jeux synthétiques ; aucune publication ni récupération réelle d'avis.

## E6 — Parrainage

- **Existant :** types/sources `referral` et historique démo ; flux MISSING.
- **Manquant :** liens/codes, conditions/récompenses configurables, parrain/filleul, validation prestation et attribution financière, prévention des abus.
- **Dépendances :** identités stables, consentement propre du filleul, prestation attestée, preuve financière et règles de récompense.
- **Acceptation :** lien utilisé volontairement par le filleul ; ne pas collecter son carnet d'adresses ; interdire auto-parrainage, réutilisation abusive et double récompense ; prestation annulée/non effectuée non récompensée ; attribution unique, consentement et STOP indépendants ; aucune récompense liée à un avis Google.
- **Gratuit en local :** codes, états, règles anti-abus, registre de récompenses fictives et tests ; aucun paiement ou contact réel.

## E7 — Jeux-concours et campagnes marketing

- **Existant :** aucun parcours complet ; MISSING.
- **Manquant :** pages, règlement/conditions versionnés, inscriptions, opt-in marketing distinct, tirage traçable, récompenses, anniversaires/saisonnalité, conversion, attribution et plafonds.
- **Dépendances :** règles approuvées, minimisation des données (anniversaire facultatif), consentements séparés, plafond multicanal partagé, agenda et preuve de prestation.
- **Acceptation :** participation possible sans opt-in marketing ; preuve de version du règlement et consentement ; exclusion des doublons selon règles publiées ; tirage auditable, résultat non réécrit silencieusement ; STOP/quotas empêchent toute sollicitation ; rendez-vous et CA attribués une seule fois ; participation/récompense jamais conditionnée à un avis Google.
- **Gratuit en local :** éditeur, pages fictives, règles, registre/tirage simulé auditable, calendrier et métriques ; aucun concours réel ni lot payé.

## Voice — option transversale

Appels et réservations scriptés testés : DEMO ONLY. Téléphonie réelle BLOCKED BY EXTERNAL INTEGRATION. Toute extension partage agenda, consentement/STOP, contrôle humain et attribution, avec qualification du prestataire, autorisations et coût avant activation.

## Références de conception

Sources officielles consultées le 18 décembre 2026 : [Google — faux engagement](https://support.google.com/contributionpolicy/answer/7400114), [Google — éligibilité et propriété](https://support.google.com/business/answer/13763036), [CNIL — communications électroniques](https://www.cnil.fr/fr/communication-electronique-quelles-regles), [CNIL — parrainage et jeux-concours](https://www.cnil.fr/sites/cnil/files/atoms/files/commerce-donnees_perso_parrainage_jeux_concours.pdf). Les critères ci-dessus sont des choix de conception prudents ; la mise en service exigera de vérifier les règles applicables au parcours réellement activé.

**Arrêt avant Lot E2 :** E1 est livré et qualifié localement sur la base D validée, dans une nouvelle PR brouillon sans fusion. Le périmètre E2 proposé figure dans `NOVIA-LOT-E2-SCOPE.md` ; validation explicite requise avant son développement, toute fusion, dépense ou intégration réelle.
