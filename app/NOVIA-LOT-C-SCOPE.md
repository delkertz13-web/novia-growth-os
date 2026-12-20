# NOVIA — Périmètre proposé du Lot C

**État : Lot C autorisé par le propriétaire le 20 décembre 2026 et réalisé sur `sales/lot-c-pro-cockpit`.** Base validée B : `e8544890b7ec7a90c2f58ff235143565a4c6f84c`. Budget 0 €. Voir `NOVIA-LOT-C-REPORT.md` pour les résultats et la limite Safari natif. Aucune fusion autorisée.

## Objectif

Rendre le cockpit compréhensible et exploitable par une professionnelle inconnue : savoir quoi traiter, pourquoi, ce qui attend son accord et ce qui a réellement été observé. Réutiliser les intentions et vues existantes du domaine NOVIA.

## Livrables proposés

1. **Accueil pro :** priorité claire entre présence à attester, messages à reprendre, récupérations et créneaux ; états vide/chargement/erreur/blocage explicites ; aucun rendez-vous automatiquement marqué absent par l'heure.
2. **Décisions et contrôle :** raison, provenance et statut de chaque action ; distinction proposé / simulé / observé / exécuté ; reprendre, rendre la main, refuser ou garder un créneau libre avec résultat visible.
3. **Résultats :** montants potentiel/réservé/confirmé lisibles ; « confirmé » explique sa preuve ; attribution et causalité distinctes ; aucun mélange du CA du jour et d'une période mensuelle.
4. **Vocabulaire et navigation :** traduire le jargon exposé quand il n'aide pas une professionnelle, dont Revenue, workflow, funnel et ready ; conserver les noms de domaines comme noms de travail dans la documentation ; accès aux fiches, décisions et sources cohérent.
5. **Agenda observé :** afficher la source et la fraîcheur connues, « à vérifier » sinon ; ne jamais calculer une disponibilité Planity sur une copie manuelle. L'interface de responsabilités détaillées sera spécifiée avec D/E2, sans prétendre qu'une intégration existe.
6. **Accessibilité et mobile :** largeur 320/393 px et desktop, texte agrandi, contraste, focus/clavier, fermeture explicite et défilement des panneaux ; Safari/WebKit et iPhone 16 disponibles.

## Critères d'acceptation

- Scénarios fictifs documentés de bout en bout avec captures et résultats avant/après.
- Toute action utilisable appelle le moteur existant ; aucun écran ou libellé ne crée un faux statut opérationnel.
- STOP, contrôle humain, consentements, agenda unique et attribution conservent leurs invariants.
- Les KPI de référence de la démo reviennent exactement après reset ; un clic Voice ne crée qu'un appel/RDV ; deux acceptations ne doublonnent pas un créneau.
- Pas de débordement masqué pour les avertissements ; actions compréhensibles au clavier et au toucher.
- TypeScript, builds démo/pilote, suite PostgreSQL obligatoire et parcours navigateur verts ; limites natives précisées.

## Hors périmètre

Développement E1–E7, nouveau moteur, transport SMS/e-mail, Google/Planity/GHL, téléphonie, paiement, achat ou déploiement. Aucun compte ou donnée cliente réelle. D garde l'onboarding ; E garde les nouveaux workflows ; F garde les contrats et la mise en service.

## Condition d'ouverture

Validation explicite du périmètre C après lecture du rapport B.1. Le mode commercial dédié, l'avant/après, le guide court et la scène STOP ont été complétés dans B.1 ; ils ne sont pas transférés à C. Préserver la branche B et sa base, ouvrir C sur une branche/PR dédiée avec base documentée seulement après validation, sans fusion automatique.

Aucun entretien avec une amie ou une professionnelle n'est requis pour poursuivre le développement après validation.
