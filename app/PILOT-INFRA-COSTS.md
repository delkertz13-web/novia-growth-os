# Coûts NOVIA Pilot P3.5 — Scaleway Paris

> **Décision du 16/12/2026 : dépenses refusées pour le moment.** Déploiement en attente ; ce devis est conservé comme référence, sans autorisation de création. Priorité à la présentation locale de NOVIA à la professionnelle. Ne pas relancer la demande de paiement sans reprise explicite du projet cloud par le propriétaire.

Relevé du **16/12/2026**, avant création payante. Projet `novia-pilot` créé ; aucun service facturable commandé. **Accord de dépense attendu.** Les prix unitaires observés, hypothèses de consommation et dépenses réelles sont distingués ci-dessous. Tous les calculs sont HT, sur 730 heures/mois ; la TVA effective dépend de la facturation du compte.

## Devis et tarifs vérifiés

| Poste | Configuration envisagée | Tarif vérifié / source | Estimation mensuelle HT |
|---|---|---|---|
| PostgreSQL 16 | Paris, DB-DEV-S, standalone, 2 vCPU partagés, 2 Go RAM, sans SLA | Console de création : 0,0156 €/h | 11,39 € |
| Stockage DB | 10 Go Block Storage 5K | Console : 0,0993 €/Go/mois | 0,99 € |
| Snapshots automatiques | Quotidiens, objectif de rétention ≥ 7 jours | Console : 0,03 €/Go/mois ; capacité du snapshot égale à celle de la DB | **2,10 € sous hypothèse** de 7 snapshots de 10 Go conservés ; rétention et éventuels backups distincts à confirmer |
| Serverless Container | 250 mCPU, 512 Mo, min=max=1, taille à qualifier | [Tarif officiel](https://www.scaleway.com/en/pricing/serverless/) : 0,00001 €/vCPU-s et 0,000002 €/Go-s ; franchises 200 000 vCPU-s et 400 000 Go-s par compte/mois | **6,40 €** avec franchises disponibles ; **9,20 €** sans franchises |
| CRON | Une fois/minute, environ 43 800 appels/mois | [Documentation](https://www.scaleway.com/en/docs/serverless-containers/how-to/add-trigger-to-a-container/) : déclencheur natif ; aucun tarif distinct trouvé dans le barème Serverless consulté | Exécution incluse dans l'hypothèse de fonctionnement continu ; supplément éventuel à vérifier dans la console avant création |
| Registry privé | Paris ; hypothèse 1 Go total de versions | [Tarif officiel](https://www.scaleway.com/en/pricing/containers/) : 0,027 €/Go/mois ; entrée et transfert intra-région gratuits ; inter-région 0,033 €/Go | 0,03 € sous hypothèse de volume |
| Secret Manager | 3 versions conservées | [Tarif officiel](https://www.scaleway.com/en/secret-manager/) : 0,04 €/version/mois + 0,03 €/10 000 appels API | 0,12 € + opérations ; coffre distinct des variables secrètes du conteneur |
| Réseau privé | Même région, sans Public Gateway ni peering | [Tarif officiel VPC](https://www.scaleway.com/en/pricing/network/) : Private Networks gratuit | 0 € pour ce réseau ; ajout de passerelle exclu |
| Trafic conteneur | Entrant/sortant | [FAQ officielle](https://www.scaleway.com/en/docs/serverless-containers/faq/) : ingress/egress gratuits | 0 € selon ce barème |
| HTTPS | Certificat géré par la plateforme | FAQ : émission/renouvellement Let's Encrypt ; aucune ligne de prix distincte trouvée | Supplément éventuel à vérifier avant création |
| Domaine | URL technique pour QA ; domaine définitif non choisi | Aucun achat demandé ni devis disponible | Achat/renouvellement exclus ; validation séparée si nécessaire |

Le devis console PostgreSQL + stockage affiche **12,38 €/mois**, hors snapshots. L'offre DB-DEV-S a été sélectionnable lors du relevé ; sa disponibilité devra être revérifiée au moment de commander. Elle convient à une qualification de petit pilote sous réserve des mesures, sans garantie de haute disponibilité.

## Calcul et enveloppe proposée

730 heures = 2 628 000 secondes. Pour une instance maintenue et facturée en continu :

- CPU : `(0,25 × 2 628 000 − 200 000) × 0,00001 = 4,57 €`.
- Mémoire : `(0,5 × 2 628 000 − 400 000) × 0,000002 = 1,828 €`.
- Conteneur : **6,398 €**, ou **9,198 €** sans franchises. Les franchises sont partagées avec les autres ressources du compte.

**Coût fixe estimé à configuration constante :** DB + volume = 12,381 €/mois ; conteneur permanent = 6,398–9,198 €/mois. Sous-total de calcul/mémoire/DB : **18,78–21,58 €**.

**Coût variable :** snapshots réellement conservés, versions d'images et secrets, appels Secret Manager, temps de coexistence pendant les redéploiements et ressources QA temporaires. Aucun doublement permanent du conteneur n'est prévu ; un redéploiement peut brièvement faire coexister deux instances malgré max=1.

**Minimum du pilote selon les hypothèses ci-dessus**, incluant 7 snapshots, 1 Go d'images et 3 versions de secrets : **environ 21,03 € HT/mois**, franchises entièrement disponibles, hors opérations et options non confirmées. **Estimation probable prudente : environ 24 € HT/mois**, sans compter sur les franchises. Ce n'est pas encore un devis final complet ni une facture.

**Enveloppe soumise à accord : 30 € HT/mois**, plus **5 € HT ponctuels** pour la restauration isolée et les essais de qualification. À titre d'illustration, cela représente 36 € TTC/mois + 6 € TTC ponctuels avec une TVA de 20 %. Une base QA identique pendant 24 h coûterait environ 0,41 € HT pour calcul et stockage seuls ; la durée réelle, les snapshots et les options restent à vérifier. Les 5 € sont une autorisation maximale proposée, pas un coût observé.

Avant commande : confirmer le coût des déclencheurs, la sauvegarde automatique retenue et sa rétention, les ressources du conteneur et le récapitulatif complet. Arrêt et nouvel accord si la configuration dépasse l'enveloppe autorisée. Une alerte de facturation ne constitue pas un plafond technique de consommation.

## Consommation observée et périmètre

**Aucune facture/consommation Scaleway vérifiée à ce stade.** Aucun montant estimé n'est présenté comme dépensé. Le dernier écran console demandait encore l'enregistrement d'un moyen de paiement.

Aucun coût GHL, Planity, SMS, Voice, paiement métier ou service marketing : ces services restent hors périmètre. Aucun domaine, Public Gateway, offre de support payante, Edge Services ou plateforme de logs payante n'est inclus dans la proposition.
