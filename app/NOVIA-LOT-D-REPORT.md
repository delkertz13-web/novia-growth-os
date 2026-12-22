# NOVIA — Lot D : onboarding professionnel

21 décembre 2026, complété le 22 décembre par la confirmation humaine du défilement. **Livré et qualifié en local sur données synthétiques, avec parcours Safari natif ciblé et glissement tactile confirmé par le propriétaire.** Le défilement au clavier est vérifié séparément. Configuration ne signifie ni intégration ni activation réelle. Budget engagé : **0 €**. Arrêt avant E1, fusion, dépense et intégration réelle ; validation du propriétaire attendue.

## Traçabilité et audit

- Branche : `sales/lot-d-onboarding`, créée depuis la tête C exacte `27b27d18092972ed16e56897b5c1efe219eb2ca5`.
- PR [#11](https://github.com/delkertz13-web/novia-growth-os/pull/11) en brouillon, cible `sales/lot-c-pro-cockpit`. Aucun changement de base des PR précédentes, aucune fusion. Tête finale vérifiée consignée dans sa description GitHub.
- Commit fonctionnel : `f3f539d16ca8abf31170df3c9376884ebbb584b9`. Première livraison qualifiée : `87da57dcbbd5e4d3b734105dcef0e21bf0163410`. Le complément natif ajoute uniquement banc de QA, documentation et preuves ; aucune source applicative modifiée. Les journaux de contrôle de la tête finale sont référencés dans la PR pour éviter une référence de commit autoréférentielle.
- Audit préalable : `NOVIA-LOT-D-AUDIT.md`. Documents C/B, scope D, offre, modèle économique, couverture, roadmap, étude Planity et contrats P3/moteur/consentement/RLS lus avant modification.
- Réutilisation : éditeurs P3, API et BusinessProfile JSONB existants, exigences communes, textes/FAQ approuvés, import CSV et provenance. Aucun second moteur d’onboarding ou d’activation.

## Parcours livré

« Mon établissement » ouvre `/pro/configuration`. Quatorze étapes séparent établissement, prestations, horaires, agenda, responsabilités, communications, domaines, réputation, parrainage, campagnes, connaissances, clientes et synthèse. Le mode autonome et le mode accompagné partagent exactement le même profil. La propriétaire ou l’administrateur habilité OWNER sur cet établissement peut enregistrer ; choisir « accompagné » n’accorde aucun droit transversal. PRO conserve la lecture du profil et ses droits P3 existants.

Chaque bloc se sauvegarde explicitement ; l’étape de reprise est enregistrée séparément. La progression mesure le parcours consulté, pas sa préparation. Retour, sélection d’étape, modification ultérieure, erreur/nouvelle tentative et protection des saisies non enregistrées sont fonctionnels. Une panne réseau laisse les valeurs locales visibles et ne prétend pas avoir écrit. Le panneau d’abandon gère focus, Tab, Échap et retour de focus. La cible de moins de 30 minutes reste **non mesurée**.

Tous les compléments partent inconnus, sans données inventées. Les statuts sont inconnus/estimés/vérifiés. Modifier une valeur vérifiée dans l’interface la remet à estimer jusqu’à une nouvelle confirmation explicite. Les champs obligatoires peuvent rester inconnus dans un brouillon ; la synthèse liste ce qui manque. Les prix et durées d’une nouvelle prestation ne sont plus préremplis par une valeur fictive. Les fermetures hebdomadaires et pauses utilisent le contrat existant.

## Contrats, persistance et responsabilités

`BusinessProfile.setup` est optionnel pour les profils antérieurs, avec schéma 1, compteur de version, sept blocs, notes et progression. Il utilise la même persistance JSONB, les transactions/verrous entreprise, RLS et l’audit existants ; aucune migration de table nécessaire. Les blocs sont validés par le serveur. Une version périmée est refusée sans écriture partielle. L’ancienne écriture de profil complet conserve D si le client l’omet et refuse sa modification hors de l’écriture de bloc versionnée.

La matrice contient treize communications et cinq responsabilités possibles : NOVIA, prestataire externe, professionnelle, désactivée, à vérifier. Six gardes réelles sont ajoutées à `requirementsFor`, déjà lu par le moteur et la readiness : confirmation, rappel, modification, Recovery annulation, Recovery absence et SmartFill. Seule NOVIA vérifiée satisfait ce prérequis, en plus de tous les contrôles antérieurs. La responsabilité est relue aux échéances existantes. Les sept autres lignes sont des déclarations pour des parcours futurs, explicitement séparées dans l’interface.

**Compatibilité importante :** un ancien profil sans matrice reste inconnu et bloque ces initiatives jusqu’à déclaration explicite de la propriétaire. La démo et les fixtures vérifiées déclarent leurs responsabilités fictives ; aucune assertion historique n’a été retirée. Le moteur propriétaire, son orchestration, STOP, les formules financières, les providers, l’authentification et les politiques RLS ne sont pas modifiés. Le panneau partagé reçoit uniquement une correction de navigation clavier, vérifiée par les replays.

Les quatre choix d’agenda conservent une autorité unique. Planity, autre agenda externe et manuel ne permettent pas d’inventer des disponibilités. Le choix NOVIA doit satisfaire tous les prérequis existants ; il ne transfère aucun rendez-vous. La double saisie reste une charge résiduelle, non résolue sans intégration qualifiée. Une responsabilité déclarée ne permet pas de vérifier les envois réels du prestataire externe.

## Concordance avec le cahier des charges

| Partie | Résultat et preuve | Limite explicite |
|---|---|---|
| 1 — Audit | Réalisé avant modification ; audit séparé et réutilisation P3 | Étude Planity conservée sur sa branche documentaire |
| 2 — Deux expériences | Autonome/accompagné, configuration commune, sauvegarde/reprise réelle | Pas de console administrateur globale ; cible de durée non mesurée |
| 3 — Établissement | Identité, contacts, adresse/zone, horaires, fermetures hebdomadaires, fuseau, secteur/langue/ton/équipe/marque | Ressources, logo, fermetures ponctuelles et adaptation linguistique restent préparatoires |
| 4 — Prestations | Prix/durée/retour conseillé par prestation, fréquence/anticipation/ressources/conditions, politiques annulation et absence | Les nouveaux paramètres préparent E2/E3/E4 ; aucun programme fidélisation nouveau |
| 5 — Agendas | Quatre choix persistants ; une autorité ; cockpit cohérent | Aucun connecteur, transfert ou temps réel externe |
| 6 — Responsabilités | Treize lignes, six gardes effectives testées avec le moteur/API/PostgreSQL | Sept parcours futurs ; pas d’orchestration autonome SmartFill |
| 7 — Huit domaines | Souhait/configuration/disponibilité/simulation/intégrations/manquant distingués | Sélection n’active ni module ni réglage d’automatisation |
| 8 — Reputation | A/B/C, liens, vérification déclarée, métriques datées/sourcées, demande neutre, validation humaine, souhait de témoignages | Aucun Google connecté ; liens déclarés non certifiés ; autorisation de publication cliente à recueillir par le futur parcours |
| 9 — Parrainage | Paramètres persistants ; refus d’un programme préparatoire sans prestation effectuée requise | E6 non développé, aucune récompense ni contrôle d’abus opérationnel nouveau |
| 10 — Campagnes | Préférences persistantes ; refus du marketing imposé ou d’une condition d’avis | E7 non développé, aucun règlement/tirage/envoi réel |
| 11 — Import | Parcours CSV existant relié, preview/mapping/doublons/erreurs/provenance/confirmation rejoués | Données synthétiques exclusivement ; aucun consentement implicite ; STOP conservé |
| 12 — Communications | Règles/plage horaire effectives P3 réutilisées ; préférences futures séparées | Jours, quota partagé, ton/canaux/situations supplémentaires ne changent pas le moteur |
| 13 — FAQ/connaissances | Liens vers éditeurs P3 réellement versionnés/approuvés, compte d’approbations | Pas d’approbation par navigation ; FAQ non inventée ; Voice future seulement |
| 14 — Expérience | Étapes, progression, reprise, brouillons, retour, erreurs, synthèse et reconfiguration | Pas d’audit VoiceOver complet ni de mesure avec une professionnelle |
| 15 — Préparation finale | Readiness existante réutilisée, raisons et informations manquantes | Plafond READY_FOR_SHADOW ; aucun bouton de mise en service réelle |
| 16 — Architecture | Même profil/API/auth/RLS/audit/consentement/attribution, séparation démo/pilote conservée | Configuration enregistrée n’est jamais une autorisation de contact |
| 17 — Qualification | TypeScript, trois builds, 316 tests, nouveaux contrôles D/replays et parcours natif ciblé | Safari iPhone16/iOS26.2 : écrans, clavier, sauvegarde/reprise, agenda, panneau et synthèse vérifiés ; glissement tactile confirmé par le propriétaire le 22 décembre |
| 18 — Git/livraison | Branche depuis la tête C exacte ; PR brouillon cible C, rapport/matrices/captures/scope E1 | Aucune fusion ; état final distant vérifié dans la PR |
| 19 — Contraintes | Budget 0 €, local, synthétique, aucune intégration ou émission réelle | STOP avant E1 et toute mise en service |

## Réglages fonctionnels et préparatoires

La matrice détaillée `NOVIA-LOT-D-SETTINGS-MATRIX.md` distingue ce qui est déjà lu par le socle de ce qui est seulement enregistré. Une valeur sauvegardée, un domaine choisi ou une politique déclarée ne suffit jamais à classer un workflow comme développé. Le programme Reputation, Referral et Campaigns reste absent ; Voice reste une démonstration scriptée. Prix 149 € HT/mois / 290 € HT de mise en place inchangés comme hypothèses, sans nouvelle validation économique.

## Qualification réelle

Preuves indexées dans `qa/lot-d/README.md`. Node 24.20.0 installé est utilisé par commande : Node 25 reste bloqué par une bibliothèque dynamique manquante. PostgreSQL 16.16 temporaire fonctionne avec l’exécution locale autorisée nécessaire à la mémoire partagée macOS ; aucune sécurité du produit ou assertion n’est désactivée.

| Contrôle | Résultat |
|---|---|
| TypeScript front et serveur | PASS |
| Builds démo, pilote et serveur | PASS |
| Suite complète PostgreSQL obligatoire | **316/316 PASS**, 29 fichiers ; aucun test ignoré ou retiré |
| Ajouts D dans la suite complète | 10 tests configuration, 5 tests HTTP/PostgreSQL/moteur, 1 test d’égalité JSONB ; assertions historiques conservées |
| Nouveau parcours D | **120/120 contrôles**, 20 par contexte Chrome/WebKit à 1440, 393 et 320 px ; vraie API, vraie authentification de test et PostgreSQL |
| Démonstration historique | **80/80 PASS**, journal de livraison séparé |
| Lot B.1 | **65/65 PASS**, sept scènes/STOP/reset/Voice unique/attribution |
| Lot C | **72/72 PASS**, cockpit et KPI déterministes |
| Safari natif iPhone 16 | **Parcours ciblé qualifié**, 31 captures, état final vérifié par la vraie API/PostgreSQL ; défilement clavier PASS et glissement tactile confirmé humainement |

Les tests D couvrent notamment sauvegarde/reprise par une seconde session, contrôle de version et ancien client, rollback, OWNER/PRO/RLS, responsabilités externes/inconnues, relecture à l’échéance et STOP, non-activation, prestations 21/35 jours, quatre agendas, Reputation A/B/C, préférences parrainage/campagnes, preview CSV et reprise, erreurs réseau visibles et nouvelle tentative. Les navigateurs vérifient largeur/contenu des contrôles, panneau clavier et absence d’erreur JS ou de tentative externe. Ce contrôle ciblé n’est pas un audit WCAG intégral.

Les captures ont été produites dans les vrais écrans ; les séances D utilisent des sessions synthétiques obtenues par le protocole normal de l’API avec l’authentificateur de test existant. Aucun backend simulé n’est substitué. Deux pannes réseau sont injectées explicitement pour tester les erreurs. Les replays commerciaux restent dans leur environnement de démonstration indépendant sans API.

Après la réponse « deverouill » du propriétaire, contrôle natif sur iPhone16/iOS26.2 : modes autonome/accompagné, navigation par bouton et sélecteur iOS, saisie accentuée, clavier logiciel visible et fermeture, sauvegarde du nom et d’un secteur estimé, rechargement, reprise depuis l’entrée sans étape explicite, quatre choix d’agenda, enregistrement externe, protection du brouillon et fermeture par Échap, responsabilités inconnues, Reputation A/B/C et synthèse sans activation. Le banc natif confirme l’état final et zéro message ; le lien de transfert de session est à usage unique et un accès API sans session reste refusé.

Ce banc de test séparé transfère dans Safari la session synthétique obtenue par la vraie API, équivalent de l’injection de cookies des tests Playwright. Il n’appartient pas au serveur produit et ne désactive aucune authentification. La création d’une passkey via Apple/Safari n’est pas qualifiée. Pas de preuve de boucle de focus native déduite d’un simple appui Tab : la boucle reste prouvée par Chrome/WebKit. Le glissement de l’outil n’a pas déplacé la page ; Space la fait défiler. À la question distincte sur le glissement de l’écran « Vérification finale » du Lot D, le propriétaire répond le 22 décembre : « Oui, le contenu défile ». Ce point est une confirmation humaine, pas un test automatisé ni une réutilisation de la preuve C. Voir `qa/lot-d/native-iphone16/owner-confirmation.md`.

La requalification après rangement des bancs sous `server/test/qa/` est entièrement verte sur `9513c47dfecb1f0aec667a24866a6086c2fb7483` : TypeScript, trois builds, 316/316 tests et 337/337 contrôles navigateur. Journaux et manifeste conservés dans `qa/lot-d/qualification-final-native/`. La confirmation du 22 décembre et son commit de documentation n’altèrent aucun code applicatif, banc ou assertion de cette version qualifiée.

Les **217 contrôles historiques sont tous rejoués**, en plus des 120 contrôles D : **337/337 PASS**. Les branches distantes A (`17ded03`), B (`e854489`), C (`27b27d1`), Planity (`67a0e39`) et P3.5 (`c467e68`) ont été vérifiées conservées ; PR #7/#8/#9/#10 ouvertes en brouillon, non fusionnées.

Les tentatives intermédiaires sont conservées et identifiées comme telles : fixtures sans responsabilité désormais exigée, fausse détection de brouillon après réordonnancement JSONB, débordements WebKit dus aux libellés de listes, scénario de test sans modification, puis navigation Tab native sortant du panneau. Ces résultats ne sont pas présentés comme une validation de livraison. Les captures C et la confirmation de défilement C du propriétaire ne sont pas des preuves D.

L’espace disque est vérifié avant les qualifications (environ 0,5 Gio disponible ; fluctue avec les bases temporaires). Navigateurs exécutés successivement, captures JPEG et journaux compacts. Aucun cache, projet, base utilisateur, preuve ou fichier personnel supprimé pendant D. Aucun paquet installé.

## Écarts et suite proposée

Limites du contrôle natif ciblé : aucun iPhone physique, audit VoiceOver complet ou création de passkey Apple/Safari qualifié. Le glissement tactile est désormais confirmé humainement. Les réglages multi-ressources, marque visuelle appliquée, fermeture ponctuelle automatique, politique de jours/quota partagé, adaptation du ton/langue et les programmes E sont préparatoires, tels qu’affichés. L’assistance NOVIA utilise une habilitation OWNER existante par établissement ; aucun accès administrateur global ajouté. La provenance des nouveaux paramètres est une note de bloc et l’audit du profil, sans vérification externe automatique. La durée cible et une mise en service réelle ne sont pas qualifiées.

`NOVIA-LOT-E1-SCOPE.md` propose uniquement le prochain périmètre : demandes entrantes synthétiques, qualification, file professionnelle, proposition/réservation et attribution sans double comptage, en réutilisant le moteur et les gardes. **E1 n’est pas commencé. Validation du propriétaire attendue ; aucune fusion, dépense ou intégration réelle.**
