# NOVIA — Lot E1 : périmètre de référence

Périmètre proposé le 21 décembre, autorisé et développé le 22 décembre 2026 depuis D `fd1d17a`. Les sections ci-dessous conservent le cahier des charges préalable ; état livré et écarts : `NOVIA-LOT-E1-REPORT.md` et `NOVIA-LOT-E1-COVERAGE.md`. Budget 0 €, uniquement local/synthétique, sans intégration, envoi réel, fusion ou déploiement.

## Résultat attendu

Une professionnelle peut suivre une demande entrante synthétique, comprendre sa qualification, prendre la main, proposer une suite et rattacher une réservation réellement enregistrée dans le modèle local. Une demande, une proposition, une réservation et un revenu confirmé restent quatre états distincts.

## Réutilisation obligatoire

- Moteur propriétaire, événements, intentions métier, API et transactions/RLS existants ; aucune orchestration parallèle.
- BusinessProfile/onboarding D, niveaux de preuve, agenda faisant foi et fraîcheur ; aucune disponibilité d’un agenda externe déduite d’une copie.
- Réservation, source d’attribution, triage/FAQ approuvée et garde `evaluateW01FollowUp` existants ; ce socle n’est pas encore un pipeline produit complet.
- Consentement par canal/finalité, STOP, contrôle humain, audit, idempotence, règles d’envoi et séparation démo/pilote.

## Contrats et travail proposés

1. Spécifier les états et transitions de demande : reçue, à clarifier, qualifiée, proposition à valider, en attente, convertie, close/refusée. Définir l’auteur, la date, la source et les identifiants ; la qualification ne peut pas être inventée par un libellé.
2. Créer une saisie locale authentifiée avec provenance, dédoublonnage conservateur et consentement indépendant. Ne pas importer automatiquement une liste comme prospects sollicitables. Définir conservation/export/arrêt selon les mécanismes existants.
3. Créer la file professionnelle : raison, information manquante, action proposée, accord requis et effet d’un refus. Toute action passe par une intention métier autorisée.
4. Réutiliser la FAQ approuvée ; inconnu/sensible → clarification ou reprise humaine. Une simulation de réponse doit rester explicitement telle ; aucun transport réel.
5. Préparer une proposition de réservation. Agenda NOVIA vérifié : disponibilité calculée par les règles existantes puis revérifiée à l’écriture. Planity/externe/manuel : demande de vérification humaine et référence déclarée ; aucune écriture externe ni faux créneau disponible.
6. Rattacher la réservation par identifiant stable et conserver la source initiale ; ne pas créer de revenu confirmé ni causalité automatique. Ne pas compter deux fois une conversion.
7. Ajouter les métriques du pipeline sur une période explicite, avec inconnus et taille de cohorte ; pas de comparaison de périodes différentes ni taux de conversion inventé.

Contrat W01 défini avant codage dans `NOVIA-LOT-E1-AUDIT.md` : déclencheur, délai, finalité, responsabilité propre et arrêt. La matrice D n’a pas de ligne « suivi prospect » ; l’ajouter exige un contrat versionné compatible, une garde commune et des tests. Aucune réutilisation silencieuse de la responsabilité « confirmation de réservation ».

## Critères d’acceptation proposés

| Scénario | Preuve requise |
|---|---|
| Nouvelle demande → clarification → qualification → proposition → réservation | États persistants, auteur/source, intentions et événements réels ; rechargement et reprise |
| Demande réémise / réservation rattachée deux fois | Une demande et une conversion, idempotence prouvée sous concurrence PostgreSQL |
| Profil incomplet, prix/FAQ estimés, agenda ancien | Blocage ou demande humaine explicable ; aucun contenu ou créneau inventé |
| STOP, absence d’accord par finalité, main humaine, responsabilité inconnue/externe | Relance bloquée au départ et à chaque échéance ; aucun consentement rétabli par qualification |
| Refus / fermeture / réservation obtenue ailleurs | Arrêt des actions planifiées ; audit ; aucune relance automatique après fermeture |
| Deux établissements / rôles | RLS et autorisations conservées, aucune fuite de demandes ou métriques |
| Démo et qualification | Jeux explicitement synthétiques, reset déterministe, Chrome/WebKit desktop393/320 ; tests complets et replays historique/B.1/C/D |

## Hors périmètre

E2–E7, SmartFill autonome, satisfaction/réactivation/avis/parrainage/campagnes, téléphonie, transports, connecteur Planity, formulaire public collectant de vraies données, Google/GHL, paiement et cloud. Aucun achat ni compte client réel. Le parcours local ne vaut pas PILOT READY ou LIVE READY.

Branche E1 distincte depuis la tête D validée, nouvelle PR brouillon ciblant D. STOP avant E2, toute fusion, dépense ou intégration réelle.
