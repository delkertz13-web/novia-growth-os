# NOVIA — Périmètre proposé du Lot D

**Préparé seulement. Non développé et non autorisé par le Lot C.** Budget proposé : 0 €, sans intégration, donnée cliente réelle, dépense ou déploiement. Aucun entretien avec une professionnelle n’est une condition de développement.

## Objectif

Transformer la préparation pilote existante en une configuration guidée et reprenable pour une professionnelle inconnue. Les informations inconnues doivent rester inconnues ; un écran terminé ne signifie pas qu’une capacité est activable.

## Existant à réutiliser

- `pilot/onboarding.ts`, formulaires de préparation et `BusinessProfile` ; validation partagée navigateur/serveur.
- UNKNOWN / ESTIMATED / VERIFIED, auteur/date/notes des faits, modèles/FAQ approuvés et exigences communes au moteur.
- API persistante, authentification par passkey et isolation PostgreSQL ; import CSV avec prévisualisation/dédoublonnage, saisie manuelle sourcée.
- Readiness par capacité et Shadow Control Center ; cockpit C qui révèle les informations manquantes.

## Travail proposé et acceptation

| Partie | Travail attendu | Acceptation locale |
|---|---|---|
| Entrée et reprise | Progression, retour, sauvegarde explicite, reprendre où l’on s’est arrêtée ; états de lecture/erreur | Rechargement puis reprise avec le même profil ; échec d’enregistrement visible sans faux succès |
| Identité et prestations | Français clair, champs obligatoires expliqués, horaires/fuseau, prestations/prix/durée, pauses | Données synthétiques validées ; erreurs précises ; aucune valeur fictive injectée dans une entreprise neuve |
| Niveau de preuve | Valeur, statut, source/justification et auteur/date selon le modèle ; distinguer enregistrer et vérifier | ESTIMATED ne devient jamais VERIFIED par navigation ou fin de formulaire ; historique conservé |
| Agenda unique | Choix explicite Planity ou NOVIA ; conséquences, source et fraîcheur connues/inconnues | Scénario A : Planity fait foi ; aucune disponibilité réelle calculée sur sa copie ; aucune connexion Planity |
| Responsabilités | Recueillir confirmations, rappels, reports, annulations, satisfaction et campagnes ; un responsable ou « inconnu » par communication | Toute extension au contrat doit être versionnée et testée côté serveur. Un simple questionnaire ne doit pas prétendre modifier les gardes moteur. D peut enregistrer la préparation ; l’application opérationnelle complète reste à E2 |
| Textes et réponses | Relecture guidée, versions, approbation explicite, exclusions sensibles | Texte non approuvé = capacité bloquée ; données inconnues jamais remplacées automatiquement ; pas de message réel |
| Données et consentements | Présenter saisie/import, provenance, doublons, limites du CSV et preuves de consentement | Importer un fichier synthétique ne crée aucun accord marketing ; STOP antérieur conservé ; preview annulable |
| Synthèse utile | Liste des capacités prêtes/bloquées et raisons, lien vers les champs à corriger | Même résultat que `requirementsFor`/readiness ; pas de seconde logique d’activation ; rien n’est envoyé |
| Accessibilité | Mobile 320/393 px, clavier, focus, boutons, panneaux et erreurs | Chrome/WebKit + Safari natif si accessible, captures et non-régression B/C |

## Limites et dépendances

La responsabilité détaillée des communications n’existe pas encore dans `SchedulePolicy` : seuls l’agenda faisant foi et les rappels externes y sont disponibles. Avant tout changement de contrat, D devra spécifier la compatibilité des profils existants, la validation serveur, la persistance, la readiness et les tests. Si l’application de cette matrice relève d’E2, D doit la laisser explicitement non activée et ne pas annoncer un mécanisme anti-doublon supplémentaire.

La preuve financière reste une déclaration selon le modèle actuel. Le choix de Planity ne qualifie ni une API, ni un partenariat, ni un export temps réel. L’étude Planity demeure une branche documentaire séparée. Aucun connecteur, workflow E1–E7, transport réel, compte réel ou cloud n’entre dans D.

## Livraison attendue après autorisation

Branche/PR dédiée depuis une base explicitement validée, rapport D avec matrice exigences/code, captures, TypeScript, trois builds, suite PostgreSQL complète et replays B/C. Préserver toutes les branches précédentes et ne rien fusionner automatiquement. Le périmètre et les critères de passage d’E devront être proposés, sans démarrer E.
