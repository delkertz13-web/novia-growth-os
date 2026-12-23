# NOVIA — G1A — Snapshot modèle : capture et requalification

**État : checklist, aucun snapshot créé.** Les [snapshots GHL](https://help.gohighlevel.com/support/solutions/articles/48000982511-snapshots-overview) copient des actifs de configuration sélectionnés, pas l'activité réelle. La liste dépend des options visibles dans le plan et de l'état de la location ; vérifier l'écran de capture et le résultat importé avant toute affirmation.

| Étape | Sélection / action prévue | Dépendance et preuve attendue |
|---|---|---|
| 0. Modèle | Location synthétique, sans contact réel, avec dictionnaire `g1a.1` | [Pack](NOVIA-G1A-GHL-CONFIG-PACK.md) approuvé ; écran des actifs inventorié. |
| 1. Capturer | Champs contact/entreprise compatibles, custom values **sans valeurs propres au salon**, tags, pipeline et étapes, calendrier/service de démonstration, formulaires/enquêtes, modèles SMS/e-mail en brouillon, FAQ approuvée pour test, W01–W04 **désactivés** | Captures de la sélection, liste d'IDs/versions, aucun numéro ou destination de vraie cliente. W05–W12 uniquement si recettes préparatoires testées et désactivées. |
| 2. Contrôler | Vérifier les dépendances des workflows : champ, formulaire, calendrier, modèle, lien, rôle et déclencheur | Tableau source→destination ; toute référence cassée bloque la publication. |
| 3. Charger | Importer dans une seconde location **synthétique** isolée | Preuve des assets créés et de leur état désactivé ; aucun message déclenché. |
| 4. Requalifier | Deux locations : champs/types/IDs, pipeline, agenda, formulaires, permissions, STOP, report, doublons, snapshot version | Tests [G1A](NOVIA-G1A-TEST-MATRIX.md) puis tests GHL réels G1B ; corriger et recapturer si écart. |
| 5. Finaliser par établissement | Renseigner identité, horaires, services, prix, URL, textes/FAQ, responsable de chaque capacité et autorisations ; connecter les services seulement après décision séparée | Preuve d'approbation et état `VERIFIED`, test de coût et de droit ; aucune valeur fictive conservée chez un vrai client. |

**Hors snapshot :** contacts, rendez-vous, conversations, messages, historique d'avis et activité, intégrations tierces, connexion Stripe, numéros affectés à Voice AI et certains éléments privés ou nécessitant approbation/licence. La [liste officielle](https://help.gohighlevel.com/support/solutions/articles/48000982511-snapshots-overview) prime sur cette préparation. Après import, relier manuellement les comptes autorisés, vérifier les numéros/domaines/Google si décidés, les scopes, secrets serveur, réglages anti-doublons, permissions et prix. **Aucun secret, historique client ni preuve de consentement** ne transite dans le snapshot modèle. Un snapshot chargé n'est pas à lui seul un test des séquences.
