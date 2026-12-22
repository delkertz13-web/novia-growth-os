# E1 — audit et contrat avant développement

22 décembre 2026. Base vérifiée `fd1d17a158598bf6c705439ac62d56e420c8edc9`, branche `sales/lot-e1-acquisition-conversion`, future PR brouillon cible D. Budget 0 €. Scope E1, rapport D, matrice des réglages et contrats moteur/API/consentement/réservation/attribution/FAQ lus avant codage.

| Existant réutilisable | Manquant | Risque | Acceptation |
|---|---|---|---|
| Moteur unique, Tx, intentions, API authentifiée, transaction/verrou entreprise, audit/RLS | Entité prospect persistante, transitions et historique | Façade sans effet, écrasement concurrent | Toutes les actions passent par le même moteur ; version attendue, auteur/date/source/raison ; PostgreSQL réel |
| Déduplication contacts et registre de consentement | Capture idempotente et dédoublonnage prudent des demandes | Fusion ambiguë ou consentement implicite | Clé de capture durable ; réémission exacte reconnue ; identité ambiguë refusée ; nouveau contact sans aucun accord |
| Prestations vérifiées, triage sensible prioritaire, FAQ approuvée | Qualification et file explicable | Prix/FAQ estimés pris pour acquis | Données manquantes bloquantes, réponse approuvée seulement ; sensible/inconnu vers clarification humaine |
| Disponibilité et création de réservation existantes, verrou PostgreSQL | Proposition revue puis rattachement prospect | Faux temps réel externe, double conversion | NOVIA vérifiée : calcul puis recheck ; externe : référence et contrôle humain renouvelé ; un RDV lié à une demande au plus |
| `evaluateW01FollowUp`, séquences, outbox, échéances et STOP | Parcours W01, modèle approuvé et responsabilité propre | Double message, reprise après STOP | Extension du même aiguillage/ordonnanceur, garde au départ/échéance ; aucun transport réel |
| Présence attestée et preuve financière existantes | Métriques de cohorte des demandes | Réservation = paiement, causalité inventée | Demandes/qualification/proposition/réservation/prestation/revenu séparés, période explicite, source initiale immuable |

## W01 : spécification retenue

- **Réponse réactive** à une question : lecture de la FAQ approuvée, transactionnelle dans le contexte de la demande, sans relance automatique ; inconnu/sensible → clarification/main humaine. Le pipeline affiche un résultat local, jamais une réponse envoyée.
- **Relance proactive W01** : finalité **promotionnelle**, choix conservateur pour E1. Déclencheur : demande en attente d’une proposition validée, puis planification explicite par la professionnelle. Aucune relance créée par capture ou qualification seule.
- Délais et maximum : champs `rules.w01` existants et vérifiés ; plafond opérationnel E1 d’une relance par demande, après proposition validée, inférieur ou égal au maximum configuré. Pas de nouvelle cadence multicanal E2.
- Consentement : accord SMS marketing explicite avec preuve, accord transactionnel exigé par la garde W01 existante, aucun STOP ni reprise humaine. Une entrée dans le pipeline n’accorde rien. Le canal SMS doit être autorisé dans les réglages.
- Responsable : nouvelle ligne `followUp` du schéma de configuration 2 ; anciens profils schéma1 migrés logiquement avec cette ligne inconnue. Seule NOVIA vérifiée satisfait la garde ; ne jamais réutiliser « confirmation de réservation ».
- Texte : nouveau modèle W01 versionné/approuvé par le mécanisme P3, finalité marketing ; modèle absent/estimé/non approuvé bloque la relance.
- Suspension : main humaine, accord retiré, responsabilité inconnue/externe/désactivée, profil/modèle non vérifié ou suivi incompatible. En dehors de la plage horaire : attente selon la règle commune. Relecture à l’échéance et avant traitement de la file.
- Reprise : action humaine explicite après revérification ; rendre la main ou réaccorder un consentement ne réarme pas silencieusement le suivi.
- Clôture : réservation liée ou déjà obtenue ailleurs, refus, abandon, doublon, limite atteinte, opposition STOP. Un STOP arrête le suivi ; aucune nouvelle demande ou qualification ne le lève.
- Exécution locale : décision et message **shadow/simulé uniquement**, jamais d’envoi réel. Les états du pipeline sont réels et persistants ; les communications ne le sont pas.

## Conservation et intégrité

Nouvelle table prospects avec RLS forcée ; historique par entité et audit existant. Clé de capture et lien de réservation uniques par établissement. Compatibilité des profils/états anciens explicite. Export/anonymisation étendus pour ne pas oublier les nouvelles données. Pas de modification des anciennes migrations ni des formules financières. Les gardes STOP, l’authentification, les providers et la séparation démo/pilote sont préservés.

Qualification : 12 scénarios d’acceptation PostgreSQL demandés, unitaires ciblés, TypeScript, trois builds, navigateurs Chrome/WebKit desktop393/320, replays historique/B.1/C/D. Conserver les preuves, vérifier le disque, aucun nettoyage non autorisé. STOP avant E2, fusion, dépense ou intégration réelle.
