# NOVIA — Étude de faisabilité du connecteur Planity

**Statut : étude documentaire — arrêt avant développement**  
**Périmètre :** réduire la ressaisie des rendez-vous des professionnels qui conservent Planity, sans connecter de compte client, sans scraping, sans donnée réelle et sans changement de code métier.

Cette étude est indépendante du Lot B et de P3.5. Elle ne constitue pas une autorisation d’intégration et ne prétend pas donner accès à la disponibilité Planity en temps réel.

## 1. Conclusion exécutive

La faisabilité est **partielle et conditionnelle**.

- **API/partenariat officiel :** voie stratégique, mais aucune API de données, documentation d’authentification, portée, webhook ou autorisation exploitable n’est vérifiée dans les sources examinées. Il faut une réponse écrite de Planity avant toute conception de production.
- **Notifications e-mail :** Planity documente l’envoi de notifications pour les nouveaux rendez-vous en ligne et les rendez-vous annulés sur l’agenda, vers une ou plusieurs adresses choisies par l’administrateur. La couverture des rendez-vous saisis manuellement, des déplacements et des modifications n’est pas établie.
- **Export CSV/Excel détaillé :** c’est la première voie techniquement prudente pour une réduction contrôlée de la ressaisie. L’export doit être activé par le service client, est réservé au responsable de l’établissement et est envoyé à l’adresse de facturation. Il s’agit d’un instantané, pas d’un flux temps réel.
- **Module de réservation intégré :** il permet de conserver Planity comme autorité de réservation sur un site, mais l’article décrit un module de présentation/réservation, pas une API de lecture de l’agenda pour NOVIA.

**Recommandation :** commencer par un adaptateur d’export CSV/Excel en mode aperçu, dédoublonnage et validation manuelle, avec des jeux de données synthétiques. Étudier séparément le module marque blanche comme expérience de réservation. Ne considérer les e-mails que comme signaux complémentaires autorisés, et l’API uniquement après qualification officielle Planity.

## 2. Sources officielles examinées

| Source | Ce qu’elle vérifie | Ce qu’elle ne vérifie pas |
|---|---|---|
| [Notifications e-mail et notifications](https://support.planity.com/hc/fr/articles/28017274711058) | Dans Admin → Paramètres Établissement → Notifications, l’administrateur peut choisir l’application, l’e-mail ou les deux, et ajouter des adresses. L’article cite les nouveaux rendez-vous en ligne et les rendez-vous annulés sur l’agenda. | Pas de schéma d’événement, identifiant stable, garantie d’ordre, délai, reprise, ni couverture documentée des créations/modifications manuelles ou déplacements. |
| [Export détaillé des rendez-vous](https://support.planity.com/hc/fr/articles/36791937129746) | Après activation par le service client, le responsable peut exporter une période en Excel ou CSV avec « Inclure les détails RDV ». Le fichier détaillé est envoyé à l’adresse de facturation. | Pas de nom de colonnes publié, d’identifiant stable confirmé, de fréquence automatique, de webhook, ni de sémantique complète des statuts. |
| [Fichier client](https://support.planity.com/hc/fr/articles/28110259665938) | L’export du fichier client est contrôlé par l’adresse administrateur/responsable et envoyé à cette adresse ; il s’agit d’un accès distinct et sensible. | Cela ne documente pas un flux de rendez-vous ni un droit général de réutiliser les données clientes dans NOVIA. |
| [Module de prise de rendez-vous sur un site](https://support.planity.com/hc/fr/articles/28139067834386) | Le module marque blanche doit être activé ; le code fourni peut intégrer la réservation, les cartes cadeaux, la boutique ou le compte, avec plusieurs réglages d’affichage. | Le « code/clé API » de l’article concerne l’intégration du module ; il ne prouve pas une API de données, un accès aux disponibilités pour NOVIA ou des callbacks d’événements. |

## 3. Comparaison des quatre voies

| Voie | Informations accessibles | Couverture et synchronisation | Risques/limites | Charge résiduelle |
|---|---|---|---|---|
| **API ou partenariat officiel** | Inconnue à ce stade. À confirmer : rendez-vous en ligne et manuels, client, prestation, ressource, statut, horodatages et identifiants. | Potentiellement la meilleure couverture des créations, modifications, déplacements et annulations, mais seulement si Planity confirme les événements, les identifiants et les garanties de reprise. | Autorisation, contrat, confidentialité, consentements, coûts, limites et droits d’écriture inconnus. Ne rien déduire du mot « API » du module marque blanche. | Faible après qualification si un flux officiel existe ; élevée avant qualification. |
| **Notifications professionnelles** | Notifications configurables par type ; les sources vérifient nouveaux rendez-vous en ligne et annulations sur l’agenda. | Asynchrone, dépendant de l’e-mail ; aucune disponibilité temps réel. Les créations manuelles, edits et déplacements ne sont pas prouvés. | Messages perdus, doublons, ordre différent, modèle modifié, absence d’identifiant ou de timezone ; traitement d’e-mails et données personnelles à encadrer. Risque de double communication si NOVIA réémet sans contrôle. | Paramétrage faible, tri et rapprochement quotidiens moyens à élevés. |
| **Export CSV/Excel détaillé** | Instantané détaillé sur une période choisie, après activation support ; Excel/CSV et détails RDV. | Peut contenir les rendez-vous présents dans la période, mais cadence manuelle et décalage entre deux exports. Une absence dans un fichier ne vaut pas annulation. | Schéma, IDs, statut et historique à confirmer. Les suppressions/modifications demandent des exports chevauchants et un contrôle. Envoi à l’adresse de facturation : ne pas rediriger sans accord explicite. | Activation initiale moyenne ; export et validation réguliers moyens ; ressaisie fortement réduite mais non supprimée. |
| **Module intégré sur site NOVIA** | Parcours de réservation Planity et contenus activés par Planity ; Planity reste le lieu de réservation. | Évite de recréer une logique de réservation et limite le risque de double agenda si Planity est la source unique. Ne fournit pas, d’après la source, un flux d’agenda vers NOVIA. | Activation et règles commerciales à confirmer ; dépendance au module, CSP/cookies/redirection et évolution du code d’intégration. Ne résout pas la reprise des rendez-vous existants. | Faible pour la saisie des nouvelles réservations ; élevée pour synchroniser l’agenda existant dans NOVIA. |

### Réponse par exigence

- **En ligne / manuel :** seul l’export est susceptible de couvrir les deux, mais il faut le vérifier sur un export autorisé ; les e-mails cités ne suffisent pas.
- **Modification / déplacement / annulation :** non garanti par les pages consultées ; demander la sémantique exacte à Planity.
- **Identifiants et déduplication :** non publiés dans les sources ; NOVIA doit refuser un import automatique tant qu’un identifiant stable ou une règle de rapprochement validée n’est pas connu.
- **Fréquence / décalage :** e-mail asynchrone et export par période ne permettent pas de promettre une disponibilité instantanée.
- **Accès / confidentialité :** responsable, adresse administrateur ou facturation et activation Planity sont des contrôles importants ; tout transfert doit être autorisé, minimisé et traçable.
- **Double communication / réservation :** Planity doit rester l’autorité de réservation ; NOVIA ne doit ni envoyer de confirmation ni écrire dans l’agenda à partir d’un simple signal non contrôlé.

## 4. Architecture événementielle proposée

```text
Planity
  → Adaptateur d’import (e-mail autorisé ou fichier autorisé)
  → Artefact brut immuable + provenance
  → Normalisation
  → Clé d’idempotence / dédoublonnage
  → Contrôle humain, aperçu et file de différences
  → NOVIA (lecture contrôlée uniquement au départ)
```

Chaque entrée doit conserver : source (`PLANITY_NOTIFICATION` ou `PLANITY_EXPORT`), hash de l’artefact, période, date de réception, timezone, établissement, identifiant externe s’il existe, niveau de confiance et décision de contrôle. Les exports utilisent une fenêtre chevauchante ; l’absence d’un rendez-vous dans un export ne devient jamais automatiquement une annulation. Aucun envoi client, SMS, Voice, paiement ou écriture Planity n’est déclenché.

## 5. Scénarios simulés sans données clientes

Les scénarios suivants doivent être joués uniquement avec des identifiants synthétiques (`SYN-001`, etc.) :

1. nouvelle réservation en ligne puis notification reçue ;
2. annulation en ligne puis notification reçue ;
3. rendez-vous saisi manuellement, visible seulement dans un export ;
4. déplacement et modification entre deux exports ;
5. même e-mail reçu deux fois ;
6. même rendez-vous présent dans deux périodes chevauchantes ;
7. deux rendez-vous du même client synthétique ;
8. annulation absente d’un export suivant ;
9. fichier mal formé, colonne inconnue ou timezone absente.

Le résultat attendu est un aperçu avec ajout/modification/annulation proposée, provenance, confiance et action requise — jamais une action réelle.

## 6. Questions à adresser à Planity

1. Existe-t-il une API officielle ou un programme partenaire autorisant la lecture des rendez-vous d’un établissement ? Où sont les conditions, la documentation, l’authentification, les scopes, les limites et le tarif ?
2. Le flux couvre-t-il les réservations en ligne **et** saisies manuellement, les déplacements, modifications, annulations, restaurations et suppressions ?
3. Quels sont les identifiants stables, statuts, horodatages, timezone, ordre des événements, retries et garanties d’exhaustivité ? Des webhooks sont-ils disponibles ?
4. L’export détaillé fournit-il un identifiant rendez-vous stable, un identifiant client non ambigu, le statut, la date de dernière modification et l’auteur de l’action ? Peut-il être planifié ?
5. Les notifications contiennent-elles un identifiant, le type d’événement, l’heure effective et la timezone ? Les créations/modifications manuelles sont-elles notifiées ?
6. Le module marque blanche offre-t-il seulement une interface de réservation, ou aussi un accès de données/callback officiellement documenté ?
7. Quelles autorisations du professionnel et quels consentements sont requis pour transférer, conserver et rapprocher ces données dans un outil tiers ? Quelles durées de conservation, mesures de sécurité et responsabilités contractuelles s’appliquent ?

## 7. Proposition d’implémentation progressive

| Phase | Objet | Garde-fou |
|---|---|---|
| 0 — qualification | Obtenir les réponses et autorisations Planity ; zéro connexion et zéro dépense. | Aucun code métier ni donnée réelle. |
| 1 — contrat hors ligne | Définir le format d’entrée, la provenance, l’idempotence et les décisions avec fixtures synthétiques. | Aucun appel Planity. |
| 2 — export contrôlé | Import CSV/Excel en aperçu, dédoublonnage, validation et rapprochement sur fenêtre chevauchante. | Pas d’écriture, pas de message, absence ≠ annulation. |
| 3 — signal e-mail optionnel | Ajouter les notifications seulement avec transfert choisi par le propriétaire et règles de confidentialité. | Signal/queue uniquement, jamais disponibilité temps réel. |
| 4 — API partenaire | Si Planity autorise un flux, commencer en lecture seule et comparer avec les exports. | Écritures et automatisations après validation séparée. |
| 5 — module marque blanche | Utiliser le module pour l’UX de réservation si utile commercialement. | Planity reste l’autorité ; ne pas le présenter comme synchronisation d’agenda. |

## 8. Décision et limites ouvertes

**Décision proposée :** pour l’objectif de réduction de ressaisie, la première intégration à qualifier est l’export détaillé CSV/Excel en mode contrôlé. Le module marque blanche est une piste UX indépendante. L’e-mail est un complément possible, pas une source complète. L’API/partenariat reste la cible stratégique mais est bloquée jusqu’à confirmation officielle.

**Limites ouvertes :** schéma et identifiants d’export, couverture des rendez-vous manuels et des modifications, fréquence, conditions de traitement des données, coûts/autorisation et disponibilité d’une API officielle.

**Arrêt :** ce rapport ne modifie aucun code métier, ne connecte aucun compte client, ne scrape pas Planity, n’utilise aucune donnée cliente et s’arrête avant tout développement de production.
