# P3 · PILOT 001 OPERATIONAL READINESS : rapport

Revue du **15/12/2026** · branche `pilot/p3-readiness` → [PR #6](https://github.com/delkertz13-web/novia-growth-os/pull/6), base `claude/project-thread-lcup8r` · **à valider, aucun déploiement effectué**

**En une phrase :** NOVIA Pro sait désormais préparer PILOT-001 avec la professionnelle, dire ce qui bloque chaque
capacité et pourquoi, observer en shadow, recueillir son avis et importer ses clientes. Elle reste incapable d'envoyer
un SMS, d'appeler, d'encaisser, de publier ou de déclencher GHL. Aucune information sur la Nail Artist n'a été
inventée : PILOT-001 démarre vide, tout « Inconnu ».

## 1. État de la PR et reprise

- La [PR #5 (P2)](https://github.com/delkertz13-web/novia-growth-os/pull/5) était **déjà fusionnée** lors de cette reprise : GitHub confirme le 16/11/2026 à 00:11:51 UTC, commit `74fa29fa5fc18189efdb5ca5ab6407998fbd025d`. Aucune nouvelle fusion n'a été effectuée.
- La PR #6 et sa branche P3 existaient également. Elles sont reprises et corrigées, sans créer une PR concurrente. **PR #6 ouverte, non fusionnée.**
- L'état P3 reçu (`1563188`) a d'abord été vérifié : **276 tests passent avec PostgreSQL 16 réel, aucun ignoré**, incluant les tests hérités de P2. Le chiffre historique de 250 tests P2 n'est pas présenté comme une nouvelle exécution isolée de cette ancienne branche.
- Après corrections : **280 tests passent dans chacun des quatre fuseaux** Europe/Paris, America/New_York, Asia/Tokyo et Pacific/Kiritimati ; aucun test ignoré. Types front/serveur et builds démo/pilote/serveur passent.
- La démonstration a été rejouée dans Chromium à 390 × 844 : **32 contrôles réussis**, KPI **295 / 35 / 80 / 245**. Le précédent « 33/33 » était un résultat historique ; ce nouveau parcours n'en reprend pas artificiellement le compteur.
- Le parcours pilote a été vérifié avec serveur compilé, PostgreSQL 16 local et authentificateur virtuel. Voir §17–18 pour les opérations réellement vérifiées.

### Corrections de la reprise

1. Une modification du profil est relue immédiatement par le cockpit : identité, prestations, fuseau et autorité de l'agenda. Les références utilisées par les écrans sont conservées ; un instantané d'une autre entreprise est refusé.
2. Enregistrer les règles actualise aussi la plage d'envoi effective et les échéances persistantes, dans la même transaction. Une modification invalide ne laisse aucun changement partiel.
3. Un CSV mal formé est refusé. Remplacer le fichier efface l'ancien aperçu, même si le nouveau fichier est invalide ; modifier la provenance oblige à refaire l'aperçu. Un téléphone composé uniquement de ponctuation est invalide.
4. Après un avis shadow, la décision et ses métriques sont relues sans recharger la page. Aucun avis ne change les règles.
5. Les écrans financiers du pilote parlent de montants observés ou déclarés, sans présenter le shadow comme du revenu gagné par NOVIA.
6. Le lanceur de tests détecte PostgreSQL 16 sur macOS ; `test:pilot` échoue si PostgreSQL manque. Le nettoyage ne coupe plus les connexions aux autres bases `novia_*` d'un serveur fourni.
7. Sharp est mis à jour en 0.35.6 après une alerte de dépendance ; audit npm sans vulnérabilité connue au contrôle, et conversion AVIF vérifiée.
8. Les dossiers Scaleway et coûts sont corrigés d'après la documentation officielle actuelle, avec les limites de validation explicites.

## 2. Préparation du déploiement

**Aucun déploiement effectué et aucun accès Scaleway fourni ici.** L'existence éventuelle d'un compte n'a pas été vérifiée.

[DEPLOY-SCALEWAY.md](DEPLOY-SCALEWAY.md) décrit les ressources Paris, secrets, migrations, création d'un PILOT-001 vide, invitation, contrôle de santé, ordonnanceur, retour arrière, sauvegarde et restauration.

Points à qualifier dans la console avant tout usage réel :

- **Ordonnanceur :** le minuteur de 30 secondes est complété par un CRON chaque minute, `POST /`, jeton secret. Le CRON n'est pas une garantie d'exécution toutes les 30 secondes ; mesurer le retard après inactivité et redémarrage.
- **CRON et sondes :** la documentation actuelle propose méthode, chemin, fuseau et en-têtes personnalisés. L'API v1 propose des sondes de vie/démarrage ; les anciennes restrictions du dossier ont été corrigées.
- **Secrets, TLS, réseau et limites :** configuration documentée, à vérifier sur l'infrastructure cible. La santé du processus ne prouve pas à elle seule celle de PostgreSQL.
- **Sauvegarde/restauration :** les tests locaux passent avec un superutilisateur PostgreSQL. Cela **ne prouve pas** que l'export/restauration logique actuel fonctionne avec les privilèges limités de la base managée Scaleway. Activer les sauvegardes managées et prouver une restauration isolée avant toute donnée réelle, en conservant RLS. La compatibilité de l'export logique reste à valider.
- **Image Docker :** dossier et Dockerfile présents ; image non construite ni exécutée dans cette reprise. Les builds applicatifs et le serveur compilé ont été vérifiés localement.

Les liens officiels et les commandes de recette sont dans le dossier. Aucun état « déployé et prêt » n'est revendiqué.

## 3. Coûts connus et inconnus

Détail et source officielle relue le 15/12/2026 dans [PILOT-INFRA-COSTS.md](PILOT-INFRA-COSTS.md).

- Conteneur seul : **6,27 € HT / 30 jours sous hypothèses** (0,25 vCPU, 0,5 Go, fonctionnement permanent et franchises entièrement disponibles), ou **9,07 € sans franchise**. La taille nécessaire et la facturation effective restent à confirmer.
- PostgreSQL managé : **TO CONFIRM IN SCALEWAY CONSOLE**.
- Sauvegardes, registre, secrets, CRON et domaine : montants non vérifiés dans la console, donc inconnus.
- **Total mensuel inconnu**. Aucun budget global ni coût de base n'a été inventé.

## 4. Préparation (mode rendez-vous)

Accès : NOVIA → **Pilote** → **Préparation**.

- 10 sections : Identité, Prestations, Horaires, Planity, Annulation / no-show, Communications, Clientes / consentement, Paiement, Voice, Objectifs.
- Tout se remplit avec des champs simples : aucun JSON, aucun SQL, aucun code.
- Chaque bloc a son bouton « Enregistrer le brouillon » et un signal « Modifications non enregistrées ».
- On peut s'arrêter et reprendre plus tard, sur un autre appareil (testé).
- L'accueil de la préparation montre, par section, le nombre d'éléments vérifiés, estimés et inconnus.

## 5. BusinessProfile

- Nouveau statut **ESTIMÉ** à côté d'INCONNU et VÉRIFIÉ. Il est affiché partout, avec un sélecteur à 3 choix.
- Une valeur estimée n'est **jamais** traitée comme vérifiée : seul « vérifié » débloque une capacité. C'est testé.
- Règles de saisie :
  - « estimé » ou « vérifié » sans contenu : refusé ;
  - le statut « démo » est refusé en pilote ;
  - chaque section est validée par le serveur, avec les mêmes règles qu'à l'écran.
- Ajouts au profil :
  - l'agenda de référence (Planity ou NOVIA) ;
  - « l'agenda envoie déjà des rappels » ;
  - pour chaque prestation : battement et « réservable en ligne ».
- Les informations que le moteur ne lit pas (formule Planity, objectifs, paiement…) vont dans une fiche à part, chacune avec son statut, sa note, sa date et son auteur.

## 6. Readiness par capacité

- Pas de pourcentage : un niveau par capacité, avec ses raisons et ses exigences cochées.
- Plafond de P3 : **Prêt pour le shadow**. « Prêt pour un test » et « Prêt pour le réel » sont inatteignables (testé).
- Une seule table d'exigences (`config/requirements.ts`), lue à la fois par le moteur et par l'écran : les raisons affichées sont exactement celles des blocages.
- PILOT-001 au départ :
  - tout est **Bloqué**, sauf Voice **Non configuré** ;
  - Réservation : « Planity fait foi pour l'agenda » ;
  - Rappel W02 : « Rappels déjà envoyés par l'agenda (Planity) : inconnu » ;
  - SmartFill : « Consentement marketing des clientes : inconnu » ;
  - W04 devient Prêt pour le shadow dès que ses règles et son texte sont vérifiés (avec la mention « coupée » tant que l'automatisation est désactivée).

## 7. Messages types

- Champs :
  - workflow, canal, finalité ;
  - contenu, version ;
  - statut BROUILLON / APPROUVÉ / ARCHIVÉ ;
  - auteur, date.
- Règles :
  - une seule version approuvée par message : approuver une nouvelle version archive l'ancienne ;
  - une variable inconnue est refusée ;
  - le moteur ne lit **que** la version approuvée : un brouillon ne sert à rien (testé).
- Aucun texte de la démo n'est repris : PILOT-001 démarre sans aucun message.
- La PRO rédige ; seule la propriétaire approuve.

## 8. FAQ approuvée

- Champs : question / intention, mots-clés, réponse approuvée, statut, date, auteur.
- Question inconnue, ou réponse non approuvée : la conversation passe en **besoin d'un humain**, et aucune réponse n'est inventée.
- Aucune IA générative. Testé de bout en bout : sans réponse approuvée, transmise à la pro ; une fois approuvée, NOVIA répond avec ce texte exact.

## 9. Planity, scénario A

- Par défaut : `Planity = SOURCE_OF_TRUTH_FOR_SCHEDULE`.
- Côté NOVIA :
  - aucun créneau présenté comme disponible ;
  - la réservation en ligne est refusée par le moteur ;
  - le site cliente affiche « La réservation en ligne n'est pas ouverte… ».
- Agenda : bandeau « Agenda observé : Planity fait foi ».
- Report d'un RDV : saisie libre de la date « telle que dans votre agenda », sans calcul de créneau.
- Testé même avec horaires et prestations vérifiés. Si NOVIA est vérifiée comme agenda, les créneaux réapparaissent.

## 10. Saisies manuelles

Accès : NOVIA → **Pilote** → **Saisies**.

- Créer une cliente.
- Saisir un RDV observé : date et heure libres, plus la façon dont la cliente a réservé.
- Corriger une erreur de saisie : aucun message, rappels recalculés, ce n'est pas un report.
- Inscrire en liste d'attente.
- Présente / absente / annulée / reportée, « déclarer payé », consentement et opposition restent sur les fiches existantes.
- Tout passe par API → moteur → base.

## 11. Provenance

- Valeurs : PRO_MANUAL, OWNER_MANUAL, PLANITY_EXPORT, PLANITY_NOTIFICATION, NOVIA_BOOKING, VOICE, GHL, IMPORT.
- Posée **par le serveur** :
  - saisie : selon le rôle connecté ;
  - réservation NOVIA : NOVIA_BOOKING ;
  - import : provenance déclarée.
- Le navigateur ne peut pas la choisir : refus 400 (testé).
- Une saisie manuelle n'est jamais présentée comme venant de Planity.

## 12. Shadow Control Center

- Chaque décision est racontée, par exemple : « lun. 16 nov. 14h00 · Ana A. · Nouveau RDV saisi → NOVIA aurait : Message W02 · confirmation → ✗ Texte de confirmation de RDV, ✗ Nom commercial → Résultat : bloqué… ».
- Les noms des vérifications sont en français ; le détail technique est repliable. L’exemple ci-dessus illustre le format et ne décrit pas une cliente réelle.
- Filtres : cliente, workflow, résultat, dates (validés par le serveur), et texte de la raison.

## 13. Avis

- Trois réponses : « Oui, j'aurais fait pareil », « Non, je n'aurais pas fait ça », « Je ne sais pas ».
- Commentaire facultatif.
- Une réponse par personne et par décision ; elle peut être modifiée.
- Enregistré : décision, utilisatrice, réponse, commentaire, date.
- L'avis **ne modifie aucune règle** : le profil est identique avant et après (testé).

## 14. Métriques

- Contenu :
  - nombre de décisions ;
  - « auraient été exécutées » ;
  - bloquées ;
  - les 10 raisons de blocage les plus fréquentes ;
  - avis ;
  - workflows observés.
- **Aucun revenu, aucun montant** : vérifié dans la réponse de l'API.
- Écran : « aucun montant gagné n'est affiché en shadow ».

## 15. Import CSV

- Déroulé : fichier, correspondance des colonnes (devinée puis confirmée), **provenance obligatoire** (export Planity ou autre fichier), aperçu, puis import.
- Aperçu : nouvelles, déjà dans NOVIA, en double dans le fichier, invalides.
- Avant d'importer, le serveur **recalcule** l'aperçu : il ne fait jamais confiance à celui du navigateur.
- Ce que l'import ne fait jamais : créer un consentement marketing (testé). Ni scraping, ni automatisation Planity.
- Limites : 2 000 lignes, fichier de 900 Ko maximum dans l’écran et requête API de 1 Mio maximum. Rejouer un import n’ajoute rien. Les CSV mal formés sont refusés avant import.

## 16. Connexion (UX)

- Passkeys conservées. Les mots « passkey » et « WebAuthn » ont disparu de l'écran.
- Nouveaux libellés :
  - connexion : « Se connecter avec Face ID, empreinte ou code » ;
  - première connexion : « Activer Face ID / empreinte / code » ;
  - annulation : « Connexion annulée. Vous pouvez réessayer. »

## 17. Tests et preuves de la revue

**280 tests, 22 fichiers, aucun ignoré**, avec PostgreSQL **16.16** réel ; Node **24** sur ce poste.

Commandes de recette depuis `app/` (PostgreSQL 16 installé ou chemin explicite `NOVIA_TEST_PG_BIN`) :

```sh
npm ci
npm run test:pilot
NOVIA_REQUIRE_PG=1 npm run test:tz
npm run typecheck
npm run build
npm run build:pilot
npm run build:server
npm audit
```

Les 276 tests reçus restent verts. Quatre nouveaux tests couvrent la synchronisation du profil/agenda/fuseau, le refus d'un instantané inter-entreprises, les CSV mal formés/téléphones invalides et la mise à jour atomique des règles/échéances. Les suites existantes vérifient notamment : droits OWNER/PRO, isolation en base, consentements et STOP, idempotence, concurrence, redémarrage, sauvegarde/restauration locale, Planity, messages/FAQ approuvés, import, feedback, métriques et CRON.

Contrôles supplémentaires : audit npm **0 vulnérabilité connue** au moment du contrôle ; conversion AVIF avec Sharp réussie ; diff sans erreur d'espacement. Les tests de sauvegarde sont locaux et ne lèvent pas la réserve Scaleway du §2.

### Parcours navigateur pilote rejoué

Sur une entreprise de test **`qa-p3`**, dans une base locale isolée, avec des fixtures explicitement réservées à la recette — aucune donnée de la vraie professionnelle ni d'une vraie cliente :

- première connexion avec authentificateur virtuel ; entreprise vide, informations inconnues et Voice non configurée ;
- neuf pages pilote et dix sections de préparation accessibles à 390 px, sans débordement horizontal de la page ;
- identité estimée enregistrée, visible dans l'accueil sans rechargement, conservée après rechargement ;
- aperçu CSV sans écriture, dédoublonnage, provenance invalidant l'aperçu, fichier mal formé effaçant l'ancien aperçu ; import d'une seule cliente de test avec provenance IMPORT et sans consentement marketing ;
- rédaction puis approbation d'un message et d'une FAQ de test ;
- saisie d'un RDV observé avec provenance OWNER_MANUAL, bandeau Planity, décision shadow bloquée avec raison lisible ;
- avis enregistré, métrique exacte, profil inchangé ; affichage de l'avis et des compteurs actualisé sans rechargement ;
- montants identifiés comme observés/déclarés, métriques initialement à zéro, résumé imprimable ;
- aucune erreur JavaScript ni requête vers un service externe dans les parcours surveillés.

Les résultats historiques « Pilot 14/14 » et « P3 21/21 » ne sont pas assimilés à cette nouvelle recette. Aucun contenu de test n'a été prérempli dans un PILOT-001 réel.

## 18. Mobile

- Recette dans **Chromium**, largeur 390 px et comportement mobile émulé. Captures inspectées pour la préparation et le Shadow Control Center ; résumé contrôlé en mode impression.
- L'émulation ne valide ni Safari ni un iPhone physique.
- **QA réel iPhone / Safari : PENDING QA.** Ne bloque pas la livraison P3 ; reste requis avant la première utilisation autonome de la pro.

## 19. Démo

- **32 contrôles navigateur réussis dans cette reprise** : accueil, galerie, réservation fictive, W02, absence/Recovery, SmartFill et RDV dans l'agenda, fiche/conversation/reprise humaine, Voice simulée et RDV, revenus, réglages, réinitialisation.
- KPI de référence **295 / 35 / 80 / 245** vérifiés ; la réinitialisation rétablit les valeurs attendues.
- Aucun appel API backend, aucune requête externe et aucune erreur JavaScript observés pendant ce parcours.
- Build démo vérifié sans `/api/` ni Shadow Control Center ; séparation démo/pilote couverte par les tests d'architecture. Les fixtures de démonstration restent réservées à la démo.

## 20. Limites et validation attendue

- **PR #6 à relire et valider ; non fusionnée.** P4 n'a pas commencé.
- **Scaleway non déployé** : coût total, ressources, image conteneur, réseau/TLS, ordonnanceur et restauration managée restent à qualifier sur la cible. La sauvegarde locale ne vaut pas une preuve cloud.
- **QA iPhone / Safari : PENDING QA**, non bloquant pour P3.
- Les vraies informations, prestations, textes, FAQ, tarifs, règles et consentements doivent être fournis puis approuvés par la professionnelle/propriétaire. Les fonctions existent ; ces données ne sont pas inventées.
- Import de clientes seulement ; les RDV observés se saisissent individuellement.
- Question métier héritée : traitement d'un rappel de RDV après STOP. En attendant une décision explicite, aucun envoi réel n'est permis et les protections existantes restent en place.
- **Aucun SMS, Voice, appel, paiement réel, publication, GHL ou Planity connecté ; aucune vraie cliente contactée.**

**Arrêt avant P4. Ce rapport et la PR #6 sont présentés pour validation.**
