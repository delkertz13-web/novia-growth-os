# Lot D — audit préalable et décisions

21 décembre 2026. Base vérifiée : `27b27d18092972ed16e56897b5c1efe219eb2ca5`, PR #10 en brouillon non fusionnée. Branche D : `sales/lot-d-onboarding`, cible C. Budget 0 €.

Documents lus avant modification : périmètre D, rapports C/B.1, offre, modèle économique, couverture W01–W12, roadmap et étude Planity (`research/planity-feasibility`, `67a0e39`). Contrats lus : `BusinessProfile`, exigences communes, consentement/STOP, onboarding/validation P3, API, persistance du profil, RLS et tests P3.

| Existant | Décision D |
|---|---|
| P3 : identité, prestations, horaires/pauses, agenda Planity/NOVIA, délais, consentement | Réutiliser les éditeurs et la validation serveur ; compléter, pas reconstruire |
| Retour conseillé personnalisable par prestation | Conserver ce champ réellement lu par `refillsDue` ; distinguer fréquence habituelle/anticipation/ressources préparatoires |
| Profil JSONB, verrou transactionnel entreprise, révision, audit | Persister les compléments versionnés dans ce même profil ; contrôle de version pour refuser une écriture périmée ; aucune table parallèle ni dérogation RLS |
| Droits OWNER / PRO | Conserver les droits : la professionnelle propriétaire ou l’administrateur habilité OWNER sur cet établissement configure ; le mode accompagné n’accorde aucun droit transversal. PRO conserve lecture, brouillons FAQ/textes et avis |
| Templates/FAQ versionnés approuvés, import CSV complet | Réutiliser les parcours réels ; ne pas créer un faux écran équivalent ; aucun consentement par import |
| `requirementsFor` commun à moteur/readiness | Ajouter la garde de responsabilité ici : inconnu, estimé, externe, professionnelle ou désactivé ne permet pas à NOVIA d’initier cette communication |
| Deux agendas dans le type actuel | Ajouter autre agenda externe et manuel ; seule NOVIA vérifiée peut exposer des créneaux réservables |
| Démo, ses providers simulés et ses fixtures | Déclarer explicitement les responsabilités fictives dans la configuration de démo ; préserver les KPI et toutes les assertions historiques |
| Modules E manquants | Enregistrer les souhaits et paramètres préparatoires ; aucune sélection n’active un workflow ou transport |

Les prix 149 € / 290 € restent des hypothèses. L’objectif de moins de 30 minutes est une cible non mesurée. Planity reste non connecté : aucun export ou e-mail ne prouve une disponibilité temps réel. Ressources multiples, marque visuelle dynamique, jours d’envoi et quotas partagés n’ont pas de mécanisme complet ; ces préférences restent signalées préparatoires lorsqu’elles sont enregistrées.

STOP, consentements, formules financières, authentification, providers et orchestration E1–E7 ne sont pas modifiés pour créer une nouvelle fonction. La garde de responsabilité est un prérequis partagé supplémentaire des communications existantes ; elle doit être prouvée par tests réels du moteur/PostgreSQL. Les fixtures vérifiées devront déclarer leur responsable, sans réduire leurs assertions.
