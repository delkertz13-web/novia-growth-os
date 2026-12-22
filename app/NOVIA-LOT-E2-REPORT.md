# NOVIA — Lot E2 : rapport de livraison et qualification

22 décembre 2026. Branche dédiée `sales/lot-e2-recovery-smartfill`, créée depuis la tête E1 validée `92caf06cebebc87baf90bfa181ba7e3fef149d4a` (PR #12 en brouillon). Périmètre : relances, Recovery et SmartFill **en local synthétique**, budget engagé 0 €. Aucune fusion, intégration, mise en service ou dépense. [Audit avant codage](NOVIA-LOT-E2-AUDIT.md), [matrice d’exigences](NOVIA-LOT-E2-COVERAGE.md), [preuves](qa/lot-e2/README.md), [périmètre E3 proposé](NOVIA-LOT-E3-SCOPE.md).

## Livré

- Recovery W03/W04 conserve son rendez-vous source et son historique. La professionnelle voit l’origine, la déclaration d’annulation/absence, l’état, l’échéance et le potentiel ; elle peut suspendre, reprendre explicitement après relecture, ou clôturer avec motif. Rendre la main après une reprise humaine ne réarme plus silencieusement les suivis du pilote. L’absence reste une déclaration, jamais une déduction de l’heure.
- SmartFill W12 suit l’annulation → opportunité → liste d’attente compatible → sélection justifiée → attente locale → acceptation déclarée/réservation unique, refus ou expiration. Les propositions et leurs versions sont persistées ; l’ordonnanceur existant gère l’échéance. Une sélection ne constitue ni un contact ni un message. La première réservation valide gagne sous verrou entreprise, les autres propositions sont closes.
- L’agenda NOVIA vérifié recalcule la disponibilité aux étapes sensibles. Avec Planity ou un agenda externe, un contrôle humain et une référence sont exigés à la sélection, puis une nouvelle vérification et une référence de réservation réellement obtenue à la confirmation. Aucune disponibilité externe en temps réel ni synchronisation n’est revendiquée.
- Une cadence commune bloque les décisions marketing SMS multiples pour la même cliente sur 24 h, avec priorité Recovery > W01 > W12. Consentement avec preuve, STOP, reprise humaine, responsabilité NOVIA et plage horaire sont relus à la décision et avant la file. W02 conserve sa finalité transactionnelle séparée. Les préférences avancées du Lot D restent préparatoires.
- La vue pilote dédiée est accessible depuis le cockpit. Elle montre potentiel, décision, état des propositions et renvoie au tableau financier existant. Une réservation n’est pas un encaissement : `computeRevenue` dédoublonne le potentiel du RDV source, et seul un justificatif/déclaration conforme fait passer au revenu confirmé.
- Migration additive `0005_recovery_smartfill.sql`, commandes/API validées, persistance, export et anonymisation des nouvelles métadonnées. Le moteur, l’authentification, les rôles, la RLS, les providers et la séparation démo/pilote sont préservés.

## Résultats mesurés

Sur la tête fonctionnelle E2 : TypeScript et builds démo, pilote et serveur **PASS**. Suite normale sur PostgreSQL16 réel, base jetable en mémoire : **354/354 tests, 33 fichiers, aucun ignoré**, dont huit nouveaux scénarios PG E2 et trois tests unitaires de cadence. Le premier passage de suite a révélé quatre régressions E1/pilote ; elles ont été corrigées et le passage final est vert. Aucun test, assertion ni garde de sécurité n’a été désactivé.

Navigateurs avec vraie API/auth/PostgreSQL et uniquement des données synthétiques : E2 **42/42 contrôles dans six contextes**, Chrome/WebKit desktop, 393 et 320 px. Replays sur la même tête : historique **80/80**, B.1 **65/65**, C **72/72**, D **120/120**, E1 **96/96** ; **475/475 contrôles ciblés** au total. Les captures et journaux sont indexés dans `qa/lot-e2/README.md`. La qualification ne mesure pas une durée réelle devant une prospect et ne prétend pas à un audit complet WCAG/VoiceOver ou Safari natif E2.

Les nouvelles captures volumineuses des replays B.1/C/D/E1 sont sur FIOFIOLAS, directement créées là après autorisation. Leurs journaux/résultats qualifiés et le manifeste SHA-256 sont dans le dépôt. Les anciens fichiers restent à leur place. Le Mac a refusé plusieurs écritures et démarrages Chrome lors d’un épisode `ENOSPC` ; les passages ultérieurs B.1/C ont réussi. Une base de test APFS en mémoire a permis tous les tests PostgreSQL sans toucher aux bases utilisateur. Aucun cache Chrome n’a été effacé.

## Fonctionnel, simulation et dépendances

**Fonctionnel local :** transitions persistantes, décisions humaines, consentements/STOP, filtrage, calendrier NOVIA, verrouillage, tâches, audit, réservation synthétique et calcul financier. **Simulation :** les clientes, créneaux, contrôles et références externes des tests sont fictifs ; le mode shadow inscrit ce que NOVIA aurait décidé sans transporter les messages. **Non opérationnel :** contact SmartFill réel, acceptation entrante réelle, SMS/e-mail/téléphonie, paiement, disponibilité Planity en temps réel, connecteurs GHL/Google/Planity, cloud. Une référence externe déclarée exige une vérification par la professionnelle dans l’agenda faisant foi ; NOVIA ne peut pas la prouver seul.

## Écarts et limites encore ouverts

W12 utilise une politique prudente limitée aux clientes en liste d’attente déclarée pour la prestation et le moment ; le simple retour conseillé n’autorise pas une proposition. Il n’existe aucun message W12 ni preuve de contact, donc « en attente » signifie en attente **locale** d’une acceptation déclarée. Le contrat de cadence est un plafond de décisions promotionnelles SMS sur 24 h ; il ne remplace pas une politique commerciale ou juridique validée pour une mise en service réelle. Les références d’agenda externe et d’acceptation sont saisies par une personne, sans interrogation Planity. Le banc couvre les scénarios fonctionnels et de concurrence ciblés, pas la charge ou la résistance à des pannes de production.

Le Lot E3 est proposé séparément dans `NOVIA-LOT-E3-SCOPE.md` : satisfaction authentique, alerte insatisfaction et fidélisation, sans Google ni transport. **STOP avant E3, toute fusion, dépense ou mise en service.**
