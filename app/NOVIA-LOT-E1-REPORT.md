# NOVIA — Lot E1 : acquisition et conversion

22 décembre 2026. **Parcours local synthétique réalisé ; STOP avant E2.** Budget engagé : **0 €**. Aucune fusion, intégration, donnée cliente, communication réelle ou infrastructure créée.

## Traçabilité

- Branche : `sales/lot-e1-acquisition-conversion`.
- Base D exacte : `fd1d17a158598bf6c705439ac62d56e420c8edc9`, PR #11 en brouillon, conservée sans fusion.
- Code fonctionnel qualifié : `e09b0837d948700061bfdaf0ff74067c198de693`.
- PR E1 : [#12](https://github.com/delkertz13-web/novia-growth-os/pull/12), en brouillon, cible `sales/lot-d-onboarding` ; aucun commit fusionné.
- Audit préalable : `NOVIA-LOT-E1-AUDIT.md`. Couverture exigence par exigence et douze scénarios : `NOVIA-LOT-E1-COVERAGE.md`. Preuves : `qa/lot-e1/README.md`.

## Fonctions réellement réalisées

Le cockpit pilote dispose d’une entrée **Demandes et prospects** (`/pro/demandes`). Une professionnelle authentifiée saisit une demande synthétique reçue par téléphone, message ou autre canal, conserve sa source/référence, les coordonnées nécessaires, la prestation, les contraintes et les informations manquantes. Aucun formulaire public ou connecteur n’est créé.

La demande parcourt les états **reçue → à clarifier → qualifiée → proposition à valider → en attente → convertie ou clôturée**. Les transitions écrivent un auteur fourni par le serveur (session authentifiée ou moteur pour les échéances), une date, une provenance et une justification. La version attendue empêche d’écraser une modification concurrente. La file affiche les informations manquantes, l’étape proposée et le contrôle humain requis ; une échéance de relance n’est affichée que si elle existe. Historique et résultat sont consultables après reprise/rechargement.

La capture conserve une clé d’idempotence et reconnaît une réémission exacte, même après évolution de la demande. Les alias sont persistants. Téléphone/e-mail permettent un rapprochement prudent ; identités ou coordonnées contradictoires entraînent un refus explicable, jamais une fusion silencieuse. Les clôtures **refus, abandon, doublon et réservation obtenue ailleurs** sont fonctionnelles. « Ailleurs » ne crée ni rendez-vous ni revenu local.

La qualification réutilise les prestations/prix/durées, horaires et réponses FAQ approuvées. Une donnée inconnue/estimée, une question sans réponse approuvée ou sensible empêche la qualification et renvoie vers l’humain. La réponse affichée est un texte approuvé, pas une réponse autonome inventée. Une demande entrante ne crée aucun accord transactionnel ou marketing et ne lève jamais STOP.

## Réservation, agenda et indicateurs

**Agenda NOVIA vérifié :** calcul par les contrats de disponibilité existants, avec délai, horizon, pas, pauses et battement déclarés ; disponibilité revérifiée au moment de créer le rendez-vous. La création utilise le même moteur de réservation et le même verrou PostgreSQL.

**Planity, autre agenda ou agenda manuel :** aucune disponibilité calculée ou déduite d’un export. La professionnelle déclare le créneau et une référence, atteste son contrôle à la proposition puis le renouvelle avant conversion. NOVIA enregistre uniquement sa copie locale ; aucune écriture dans Planity, aucune synchronisation et aucune suppression de la ressaisie ne sont revendiquées.

La conversion rattache un identifiant de rendez-vous stable ou un rendez-vous existant correspondant au contact, à la prestation, au créneau, au prix et à la durée. Contraintes SQL et verrou par établissement empêchent le double rattachement, la référence externe réutilisée et la double réservation ; les conversions répétées du même prospect retrouvent le même résultat. Un changement de tarif ou d’agenda exige une nouvelle proposition.

Les métriques concernent une **cohorte de demandes reçues sur la période choisie**, avec résultats observés à la date affichée. Elles séparent demandes uniques, qualifications, propositions, rendez-vous liés, prestations attestées et revenu confirmé. Le revenu utilise `computeRevenue` existant et ses preuves/déclarations ; aucune nouvelle formule financière. Doublons classés, demandes à compléter, réservations ailleurs et sources initiales sont visibles. Aucun taux inventé, revenu réservé pris pour encaissé ou résultat automatiquement attribué à NOVIA. Les résultats peuvent survenir après la période de réception, ce qui est indiqué.

## W01 : relance locale, sous contrôle humain

Le contrat a été écrit dans l’audit avant codage. La réponse réactive consiste seulement à consulter une réponse approuvée localement. La relance proactive E1 est classée **promotionnelle** : demande en attente d’une proposition validée, planification humaine explicite, délai et plafond vérifiés, modèle W01 approuvé, dernier accord SMS marketing explicite avec sa preuve propre (une ancienne preuve ne suffit pas après retrait), et accord transactionnel requis par la garde W01 existante. Plafond E1 : **une seule décision de relance par demande**, même si la configuration autorise davantage.

La nouvelle responsabilité **suivi prospect** est distincte de la confirmation de réservation. Schéma de configuration **2**, quatorze lignes ; sept capacités ont une garde de responsabilité effective. Les anciens profils schéma1 reçoivent logiquement une nouvelle ligne inconnue, sans modifier leurs treize déclarations. Une sauvegarde de l’ancien éditeur conserve cette ligne, sans la rendre responsable NOVIA.

Inconnue, estimée, externe ou désactivée : aucune initiative W01. La garde est relue au départ, à l’échéance et avant traitement en file, avec profil, proposition, consentements, STOP, contrôle humain, canal et texte approuvé. Un texte remplacé entre décision et traitement bloque l’ancien message. L’échéance hors plage attend la plage autorisée ; une suspension requiert une reprise humaine explicite, avec nouvelle génération de tâche. Rendre la main ou réaccorder un consentement ne réarme pas automatiquement le suivi. STOP, clôture ou réservation arrêtent le suivi.

La séquence, `SequenceStepDue`, l’ordonnanceur et l’outbox existants sont réutilisés. Aucun moteur parallèle. Un statut « décision enregistrée » ne signifie pas un envoi ; la fiche montre séparément le statut local du message. Les tests prouvent le message shadow et, après blocage, **zéro tentative provider**.

## Modifications de contrats et non-régression

| Modification | Justification et validation |
|---|---|
| Entité prospect additive, intentions `Prospect*`, historique et acteur serveur | Besoin de persistance et d’audit ; commandes strictement validées, aucun acteur choisi par le navigateur |
| Migration `0004_acquisition.sql` | Deux tables à RLS forcée, clés uniques et liens composites ; anciennes migrations intactes |
| Schéma setup2, modèle W01 facultatif pour anciens profils | Compatibilité logique testée, nouvelle responsabilité inconnue par défaut ; absence de modèle bloque W01 |
| Extension du même aiguillage, séquence et file | Échéance persistante/idempotente ; pas de nouveau provider ou ordonnanceur |
| Garde transactionnelle partagée dans `Tx.message` | E1 crée volontairement des contacts sans accord ; la réservation ne doit donc pas engendrer une confirmation W02 présumée autorisée. Test dédié : conversion sans accord, zéro message. STOP et les règles de consentement existantes ne sont pas affaiblis |
| Interruption W01 sur contrôle humain/consentement, exclusion de la reprise automatique Recovery | Empêche une reprise silencieuse ; tests STOP avant/après qualification, échéance/file et reprise explicite |
| Export et anonymisation étendus | Les nouveaux textes, empreintes et références ne restent pas oubliés dans les prospects ; test PostgreSQL |
| Contrôle navigateur D : 14 → 15 listes visibles | Quatorze responsabilités et navigation d’étape, au lieu de treize ; assertion exacte actualisée, aucun contrôle supprimé |

Les formules financières, les règles centrales STOP, l’authentification, les providers et la séparation démo/pilote sont conservés. La démo historique conserve ses KPI **295 / 35 / 80 / 245**, les sept étapes « Présenter NOVIA », son reset et Voice unique. Le texte de vision Acquire indique désormais que le parcours prospect existe dans l’espace pilote local, sans promettre une collecte réelle.

## Qualification

Sur le code fonctionnel cité : **TypeScript PASS**, builds démo/pilote/serveur **PASS**, suite complète **343/343 tests**, **31 fichiers**, aucun ignoré, PostgreSQL16 réel. Les 316 tests de la base D restent présents ; 24 tests PostgreSQL E1 et 3 tests unitaires ciblés sont ajoutés.

Chrome/WebKit E1 : **96/96 contrôles**, six contextes desktop 1440 px, mobile393 et mobile320. API, sessions OWNER/PRO et PostgreSQL réels ; seuls les incidents réseau destinés à vérifier la reprise sont injectés. Contrôles ciblés : navigation clavier, saisies, états bloquants, proposition externe, reprise, réémission, conversion, cohorte, STOP, clôture, permissions et absence de débordement horizontal/erreur JavaScript/tentative externe. Captures dans `qa/lot-e1/browser-qualified/`.

Replays historique **80/80**, B.1 **65/65**, C **72/72** et D **120/120** : total avec E1 **433/433 contrôles navigateur**. Versions, journaux, captures et référence Git : `qa/lot-e1/README.md` et `qa/lot-e1/qualification-confirmed/results.json`. Les validations antérieures de D ne sont pas présentées comme celles d’E1.

### Incidents de qualification et limites de l’environnement

Le lancement parallèle initial de la suite PostgreSQL a échoué avec **No space left on device**. Le disque ne disposait que d’environ 250 Mio après fermeture des bases temporaires. La première qualification à 342 tests passe avec un seul worker et sans parallélisme de fichiers. Après accumulation des captures, la requalification à 343 tests manque à nouveau d’espace : le journal d’échec `qa/lot-e1/qualification-final/test-pilot.log` est conservé. La qualification finale utilise le même PostgreSQL16 jetable avec segments WAL de 1 Mio, minimum 2 Mio et maximum cible 16 Mio, au lieu de journaux par défaut plus volumineux. Même suite, mêmes assertions, rôles/RLS et migrations ; aucun mock de remplacement ni test désactivé. Réglages d’espace réservés à cette base temporaire, sans modification de l’application ou d’une base utilisateur. Les bancs navigateur tournent successivement. Aucune suppression de cache, projet, base utilisateur, preuve ou donnée personnelle.

La revue finale a aussi ajouté un test prouvant qu’un nouvel accord non prouvé après retrait ne peut réutiliser une ancienne preuve. Toute la qualification est relancée sur cette tête finale. Des essais intermédiaires ont corrigé les sélecteurs accessibles des champs, la saisie multiligne, la compatibilité des états anciens et l’approbation du modèle W01. Les traces/captures intermédiaires E1 sont conservées et identifiées ; seuls `qualification-confirmed/`, `browser-qualified/` et `replay-*-qualified/` font foi pour la tête fonctionnelle finale. Node24 déjà installé est utilisé, le Node25 système étant inutilisable à cause de sa bibliothèque `libsimdjson` absente. Aucun achat ou installation de service nécessaire.

## Écarts et limites encore ouverts

- **Local uniquement :** pipeline, audit, réservation et métriques sont fonctionnels ; messages et propositions restent simulés/non transmis. Aucune acquisition externe automatique, aucun formulaire réel, aucun connecteur ou fournisseur qualifié.
- **Planity :** double saisie et vérification humaine résiduelles ; référence déclarée, pas de preuve de disponibilité temps réel. L’étude Planity demeure séparée et préservée.
- **W01 limité :** une décision locale par demande ; cadence multicanal, quotas partagés avancés et SmartFill autonome relèvent d’E2 et ne sont pas développés ici.
- **Brouillons :** une demande enregistrée reprend après rechargement ; une saisie non enregistrée n’est pas automatiquement sauvegardée au changement de page. Une erreur réseau conserve la saisie sur la page ouverte.
- **Qualification ciblée :** pas de charge importante, audit complet d’accessibilité, Safari natif E1 ou établissement réel qualifié. Les tests WebKit mobiles ne sont pas présentés comme une validation sur un iPhone physique.
- **Conservation des preuves :** tous les journaux/résultats et 14 captures principales sont versionnés. Après autorisation du propriétaire, les 615 autres images E1 ont été déplacées vers `/Volumes/FIOFIOLAS/NOVIA-archives/lot-e1-2026-12-22-e09b083-105203/preuves/`, après copie et vérification de chaque fichier. Environ 96 Mo libérés ; aucun cache Chrome touché. Les liens locaux des images déplacées nécessitent ce disque connecté ; le code, les journaux et les captures principales restent indépendants du disque. Manifeste : `qa/lot-e1/external-archive.json`.
- **Données synthétiques :** prestation attestée et revenu déclaré dans les tests prouvent les états du modèle, aucun revenu commercial réel.
- **Statut commercial :** parcours E1 local complet dans le périmètre défini ; cela ne vaut ni PILOT READY ni LIVE READY. Les tarifs du Lot A restent hypothétiques.

## Suite proposée et arrêt

`NOVIA-LOT-E2-SCOPE.md` prépare l’audit et l’orchestration locale des relances, Recovery et SmartFill : cadence/priorités partagées, expiration, reprise sur panne et concurrence des acceptations, toujours avec agenda fiable, contrôle humain et indicateurs sans double comptage. **Aucun développement E2 entrepris.** La poursuite du développement ne dépend pas du retour d’une amie ou d’une professionnelle.

**STOP avant E2, toute fusion, dépense, intégration ou mise en service réelle.** Rapport et PR brouillon soumis à validation du propriétaire.
