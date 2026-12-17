# Déployer NOVIA Pilot sur Scaleway (Paris) : dossier prêt, déploiement NON effectué

> **Revue P3.5 au 16/12/2026 : aucun déploiement effectué.** Connexion propriétaire et création du projet `novia-pilot` effectuées ; devis PostgreSQL relevé, aucun service facturable commandé. Voir `PILOT-INFRA-COSTS.md` et `P3.5-SCALEWAY-QUALIFICATION-REPORT.md`. Les procédures ci-dessous restent à exécuter ; les points marqués **À VÉRIFIER** exigent une preuve sur la cible.

Cible : région **Paris (fr-par)**, **Serverless Containers** + **Managed Database for PostgreSQL 16**,
secrets en variables secrètes du conteneur. Aucun SDK Scaleway dans le code : l'hébergeur reste remplaçable.

## 1. Hypothèses fragiles, à lever AVANT le déploiement

| # | Hypothèse | Ce que dit la doc publique | Parade prévue dans le code |
|---|---|---|---|
| 1 | Le minuteur interne (toutes les 30 s) tourne en continu | `min-scale = 1` garde une instance allouée, mais **aucune garantie documentée que le CPU reste actif entre deux requêtes** | Déclencheur **CRON Scaleway** chaque minute → `POST /` avec un jeton (`NOVIA_CRON_TOKEN`). Les échéances vivent en base : CRON + minuteur ne font jamais double emploi. |
| 2 | Secret Manager injecte les secrets dans le conteneur | « Secrets on Serverless Containers are not linked with Secret Manager product yet » (doc Scaleway) | Utiliser les **variables d'environnement secrètes du conteneur** ; garder Secret Manager comme coffre de référence (copie manuelle, rotation tracée). **À VÉRIFIER** si l'intégration existe désormais. |
| 3 | Configuration du déclencheur CRON | La documentation actuelle permet méthode, chemin, fuseau et en-têtes personnalisés. Les arguments JSON sont transmis dans le corps. | Choisir explicitement `POST`, chemin `/`, fuseau UTC, fréquence `* * * * *`, en-tête `Content-Type: application/json`, corps `{"token": "…"}`. Le jeton reste comparé à temps constant. |
| 4 | Le point d'accès public peut être fermé | Le produit et la console annoncent désormais des endpoints privés et la désactivation du public ; l'ancienne réserve P3 est à requalifier | NOVIA doit rester accessible en HTTPS aux appareils QA. Garder l'accès web nécessaire, avec session + appartenance pour les données et jeton CRON ; utiliser le réseau privé pour PostgreSQL. Vérifier les options effectives avant déploiement. |
| 5 | Sondes de santé | L’API v1 remplace l’ancien `health_check` par `liveness_probe` et ajoute une sonde de démarrage. L’ancienne affirmation « aucun redémarrage » ne vaut donc pas pour v1. | Configurer les sondes dans la console sur `/api/health`. Cette route vérifie le processus, pas PostgreSQL ; tester aussi une lecture authentifiée et surveiller les erreurs du scheduler. |
| 6 | TLS vers PostgreSQL | La base managée propose une connexion TLS avec certificat | `DATABASE_URL` avec `sslmode=require` (**À VÉRIFIER** au premier déploiement : certificat de l'autorité Scaleway si `verify-full` est exigé). |
| 7 | Délais et mémoire du conteneur | Limites publiques consultées : 128–12 228 Mo, 70–6 000 mvCPU, requêtes de 10 s à 60 min. | Fixer un délai adapté puis mesurer l’import et le scheduler. Import borné à 2 000 lignes / 1 Mo ; quotas réels à confirmer dans le compte. |
| 8 | L'adresse IP vue par le serveur est celle de l'appareil | Derrière le proxy de la plateforme, l'adresse peut être celle du proxy (**À VÉRIFIER** dans les journaux) | La limitation de débit par IP deviendrait alors globale (20 connexions/min) : suffisant pour 2 appareils, à revoir avant d'élargir. |

### Sauvegardes : restriction importante de la base managée

Le test local `backup.test.ts` utilise un **superutilisateur PostgreSQL**. La restauration logique
actuelle produit des `DISABLE TRIGGER` et le dump doit contourner les politiques FORCE RLS.
Scaleway limite les privilèges superutilisateur : **cette procédure locale ne constitue pas une
preuve de compatibilité avec la base managée**. Ne pas supprimer RLS pour contourner ce point.

Avant toute donnée réelle : activer les sauvegardes managées, restaurer une sauvegarde dans une
base/instance isolée via la procédure Scaleway, puis vérifier profil, consentements, décisions et
accès avec le rôle applicatif. La portabilité de l’export logique avec les privilèges réellement
accordés reste **À VALIDER SUR SCALEWAY**. Sans cette preuve, ne pas annoncer un pilote déployé prêt.

Sources officielles relues le 15/12/2026 :
- [Déclencheurs CRON](https://www.scaleway.com/en/docs/serverless-containers/scaling-and-triggers/add-trigger-to-a-container/)
- [Migration API v1 et sondes](https://www.scaleway.com/en/docs/serverless-containers/deployment/v1-migration-guide/)
- [Limites des conteneurs](https://www.scaleway.com/en/docs/serverless-containers/reference-content/containers-limitations/)
- [Concepts : min-scale et secrets](https://www.scaleway.com/en/docs/serverless-containers/concepts/)
- [Privilèges PostgreSQL managé](https://www.scaleway.com/en/docs/managed-databases-for-postgresql-and-mysql/reference-content/shared-responsibility-model/)
- [Sauvegardes managées](https://www.scaleway.com/en/docs/managed-databases-for-postgresql-and-mysql/how-to/manage-backups/)
- [Contraintes de pg_dump](https://www.postgresql.org/docs/16/app-pgdump.html)

Complément relu le 16/12/2026 : [endpoints privés Serverless](https://www.scaleway.com/en/serverless-containers/) et [FAQ Serverless](https://www.scaleway.com/en/docs/serverless-containers/faq/). La FAQ précise qu'un redéploiement peut faire coexister deux instances même avec `maxScale=1`. Les verrous transactionnels PostgreSQL par entreprise et par échéance doivent donc être qualifiés pendant le rollback ; le verrou du scheduler en mémoire ne suffit pas entre processus.

Le CRON est un réveil de secours chaque minute, **pas une garantie d’exécution toutes les 30 secondes**.
Mesurer un retard d’échéance après une période inactive et après redémarrage lors de la recette cloud.

## 2. Ressources à créer (console Scaleway)

1. **Projet** dédié « novia-pilot » (isolation des droits et de la facturation).
2. **Container Registry** (namespace privé, fr-par) pour l'image.
3. **Managed Database for PostgreSQL 16** (fr-par), plus petite offre disponible, **sauvegardes automatiques activées**
   (rétention ≥ 7 jours), accès restreint (réseau privé ou liste d'adresses autorisées), TLS.
   - base `novia` ; utilisateur propriétaire (migrations) ; puis rôle applicatif `novia_app_login` (voir §4).
4. **Serverless Containers** : namespace fr-par, puis conteneur :
   - image : `rg.fr-par.scw.cloud/<namespace>/novia-pilot:<version>` (**tag immuable**, jamais `latest`) ;
   - port 8080 ; `min-scale = 1`, `max-scale = 1` (une instance en régime stable, chevauchement possible au déploiement ; limitation de débit en mémoire par processus) ;
   - ressources : la plus petite taille qui démarre l'image (à mesurer ; **À VÉRIFIER**) ;
   - health check HTTP : chemin `/api/health` ;
   - variables (§3).
5. **Déclencheur CRON** sur le conteneur : `* * * * *` (UTC), méthode POST, chemin `/`, `Content-Type: application/json`, corps `{"token": "<NOVIA_CRON_TOKEN>"}`.
6. **Domaine** : CNAME vers le conteneur (ex. `pilote.<domaine>`), certificat géré. Les passkeys sont liées à ce domaine :
   **le choisir définitivement avant d'inviter la pro**.
7. **Secret Manager** : y ranger `DATABASE_URL`, `MIGRATION_DATABASE_URL`, `NOVIA_CRON_TOKEN` (référence), puis les recopier en
   variables secrètes du conteneur (hypothèse 2).

## 3. Variables du conteneur

| Variable | Type | Valeur |
|---|---|---|
| `DATABASE_URL` | **secrète** | `postgres://novia_app_login:<mdp>@<hôte>:<port>/novia?sslmode=require` |
| `NOVIA_ORIGIN` | normale | `https://pilote.<domaine>` |
| `NOVIA_RP_ID` | normale | `pilote.<domaine>` (ne plus jamais changer : les passkeys en dépendent) |
| `NOVIA_CRON_TOKEN` | **secrète** | 32 caractères aléatoires au moins (ex. `openssl rand -hex 32`) ; le serveur refuse de démarrer s'il est plus court |
| `PORT`, `NOVIA_STATIC_DIR` | déjà dans l'image | 8080, `/app/dist-pilot` |

`MIGRATION_DATABASE_URL` n'est **pas** donnée au conteneur : elle ne sert qu'à l'exploitant pour les migrations.

## 4. Commandes (poste de l'exploitant)

```sh
# image versionnée
VERSION=p3.5-$(git rev-parse --short HEAD)
docker build --build-arg NOVIA_VERSION="$(git rev-parse HEAD)" -t rg.fr-par.scw.cloud/<namespace>/novia-pilot:$VERSION app/
docker push rg.fr-par.scw.cloud/<namespace>/novia-pilot:$VERSION

# base : migrations (propriétaire), puis rôle applicatif (une fois)
cd app && npm ci && npm run build:server
MIGRATION_DATABASE_URL=… DATABASE_URL=… NOVIA_ORIGIN=https://pilote.<domaine> node dist-server/cli.js migrate
psql "$MIGRATION_DATABASE_URL" -c "create role novia_app_login login password '…'; grant novia_app to novia_app_login"

# P3.5 : utiliser qa-cloud-a et qa-cloud-b pour la qualification.
# Les commandes PILOT-001 ci-dessous restent interdites tant que domaine, auth,
# DB, restauration managée, isolation et scheduler ne sont pas validés.
# Après validation seulement : profil entièrement inconnu, mode shadow.
DATABASE_URL=… NOVIA_ORIGIN=… node dist-server/cli.js create-business --id pilot-001 --timezone Europe/Paris
# invitation à usage unique (72 h) : lien remis en main propre à la propriétaire
DATABASE_URL=… NOVIA_ORIGIN=… node dist-server/cli.js invite --business pilot-001 --role OWNER --label "iPhone"
```

Les migrations se lancent depuis le poste de l'exploitant (accès autorisé à la base) : le conteneur ne migre jamais
la base au démarrage. Alternative possible : un job Serverless avec la même image (**À VÉRIFIER** dans la console).

## 5. Vérifications après déploiement (dans cet ordre)

1. `GET https://pilote.<domaine>/api/health` → `{"ok":true}`.
2. Journaux : `NOVIA Pilot écoute sur 8080 (mode shadow, aucun envoi réel)`, aucune ligne `level: error`.
3. Déclencheur CRON : une ligne de journal `POST /` toutes les minutes, statut 200 (un 403 = jeton erroné).
4. Ouvrir le lien d'invitation sur l'iPhone de la propriétaire → Face ID → NOVIA Pro, bandeau « PILOTE · mode shadow ».
5. NOVIA → Pilote → Readiness : tout « Bloqué » sauf Voice « Non configuré » (entreprise vide, attendu).
6. **QA réel iPhone / Safari** (PENDING QA) avant la première utilisation autonome de la pro.

## 6. Retour arrière (rollback)

- **Code** : redéployer le tag précédent (`novia-pilot:<version précédente>`) dans le conteneur. Chaque tag est immuable ;
  « Redeploy » sur le même tag ne fait que rafraîchir le digest.
- **Schéma** : les migrations sont additives ; une version précédente du code fonctionne sur un schéma plus récent tant
  qu'aucune migration destructive n'a été publiée (règle : on n'en publie pas pendant le pilote). Pas de « down migration ».
- **Données** : restauration (§7) vers une **nouvelle** instance, puis bascule de `DATABASE_URL`.

## 7. Sauvegarde et restauration

1. **Managée** : sauvegardes automatiques quotidiennes de l'instance (console → base → sauvegardes), restauration vers une
   nouvelle instance et essai réel obligatoire. Rétention et prix : **À VÉRIFIER** (voir `PILOT-INFRA-COSTS.md`).
2. **Logique, portable** : `server/ops/backup.sh fichier.sql` (données seules ; chiffrer, stocker en UE) puis
   `server/ops/restore.sh fichier.sql` sur une base vide migrée. Procédure prouvée **localement avec superutilisateur** par `server/test/backup.test.ts`, pas sur Scaleway (voir restriction §1).
3. Avant chaque déploiement de schéma : une sauvegarde managée à la demande ; export logique uniquement après validation de ses privilèges et de sa restauration.

## 8. Ce que ce déploiement ne fait PAS

Aucun SMS, aucun appel, aucun Voice, aucun paiement, aucune connexion GHL ou Planity. Le serveur n'a aucun transport :
`outbox` et `messages` ne peuvent jamais passer à « envoyé » (contraintes en base). Mode shadow uniquement.
