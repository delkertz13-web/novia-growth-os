# NOVIA — G1B.1 — Coûts, scénarios et seuils de couverture

**Budget engagé : 0 €.** Ce modèle daté du 23 décembre 2026 sépare **tarifs publics vérifiés**, **hypothèses de volume** et **coûts inconnus**. Les 149/199/249/299 € HT par établissement et 290 € HT de mise en place sont des scénarios, **pas** des prix arrêtés ni des encaissements observés. Les calculs mensuels supposent tous les établissements facturés et payeurs ; impayés, TVA, frais de change et périodes de démarrage ne sont pas inclus. Aucune rentabilité nette réelle n'est calculée.

## 1. Ce que coûterait le démarrage

- **Aujourd'hui, avant inscription : 0 €.** Aucun service requis pour garder le G1B.1 documentaire.
- **Pendant un essai éligible :** abonnement plateforme annoncé à 0 USD pour 14 jours sur la [page standard](https://www.gohighlevel.com/pricing), ou 30 jours sur la [page officielle avec appel](https://www.gohighlevel.com/kickoff-call) si cette offre est confirmée à l'inscription. **Carte demandée** ; frais de communication, e-mail, AI, numéros et autres usages peuvent courir pendant l'essai. Pour viser 0 € d'usage, créer seulement des locations/objets synthétiques, sans numéro, envoi, appel, AI ou option payante ; vérifier le Wallet. Même ainsi, aucun zéro de facturation n'est garanti avant lecture du récapitulatif.
- **Après essai sans annulation :** 97 USD/mois Starter, 297 USD/mois Unlimited ou 497 USD/mois Founder selon [tarifs officiels](https://www.gohighlevel.com/pricing), plus taxes/frais d'usage. La page indique une facturation automatique à l'expiration. Le montant **réel en euros** dépend du cours, de la carte, des taxes et de la facture ; impossible à garantir ici.

## 2. Registre des postes

| Poste | Nature | Tarif/source et règle de chiffrage | Dans la simulation ci-dessous ? |
|---|---|---|---|
| GHL Starter/Unlimited/Founder | Fixe mensuel USD | 97/297/497 USD selon [tarifs](https://www.gohighlevel.com/pricing) | **Oui**, converti à un cours de référence daté. |
| Numéro français | Variable par location, mensuel | Le [changelog GHL d'avril 2026](https://ideas.gohighlevel.com/announcements/pricing-update-effective-april-2026) annonce un numéro local France à 1,35 USD/mois ; disponibilité, type, capacité SMS et prix final à vérifier au Wallet/checkout | Inclus seulement dans l'enveloppe hypothétique, **pas** prix confirmé pour NOVIA. Aucun numéro en essai initial. |
| SMS entrants/sortants | Variable par segment et destination | [Guide téléphonie GHL](https://help.gohighlevel.com/support/solutions/articles/48001223556-lc-phone-pricing-billing-guide) renvoie aux grilles par pays ; frais opérateur possibles. Tarif France exact non établi ici. | Enveloppe hypothétique seulement. |
| Appels entrants/sortants | Variable par minute/acheminement | Tarif France, transfert, enregistrement et numéros à confirmer ; [guide GHL](https://help.gohighlevel.com/support/solutions/articles/48001223556-lc-phone-pricing-billing-guide). | Enveloppe hypothétique seulement ; 0 minute dans le socle initial. |
| E-mails LC Email | Variable à l'usage | [Guide GHL](https://help.gohighlevel.com/support/solutions/articles/155000001156-highlevel-pricing-guide) : 0,675 USD/1 000 e-mails ; validation, domaine et warm-up éventuels en sus. | Enveloppe hypothétique. |
| Conversation AI | Option variable ou abonnement/location | [Prix AI](https://help.gohighlevel.com/support/solutions/articles/155000006652-ai-product-pricing-update-ai-employee-unlimited-plans-at-97-month) : pay-per-use selon tokens ou AI Employee Growth 50 USD/location/mois, Unlimited 97 USD/location/mois (conditions et fair use). | **0 usage dans le socle**, option à chiffrer après mesure. |
| Voice AI | Option variable ou abonnement/location **+ téléphone** | Même [source AI](https://help.gohighlevel.com/support/solutions/articles/155000006652-ai-product-pricing-update-ai-employee-unlimited-plans-at-97-month) ; modèles à la minute/tokens, frais téléphoniques séparés. | **0 usage dans le socle**, option distincte. |
| Hébergement passerelle/cockpit | Fixe/variable futur | Aucun devis ni infrastructure engagée ; TLS, exécution serveur, stockage, monitoring et trafic à chiffrer. | **Non**, coût inconnu `F`. |
| Stockage/sauvegardes | Fixe/variable futur | Rétention, région, restauration, chiffrement et volumétrie à mesurer. | **Non**, coût inconnu `F`. |
| Support/maintenance/admin | Temps fixe + variable | Assistance, incidents, mises à jour, conformité, comptabilité, rémunération et support exceptionnel à mesurer. | **Non**, coût inconnu `F + S`. |
| Acquisition commerciale | Variable/ponctuel | Prospection, démonstrations, commissions, contenu, déplacements ; aucune mesure. | **Non**. |
| Mise en place | Recette ponctuelle **hypothétique** | 290 € HT/location (Lot A) ; effort d'onboarding, migration, formation et support non mesurés. | **Non** dans le mensuel ; aucune marge de mise en place affirmée. |

Le [guide de facturation GHL](https://help.gohighlevel.com/support/solutions/articles/155000001156-highlevel-pricing-guide) précise que les usages débitent le Wallet et qu'un solde sous seuil peut provoquer une **recharge automatique de la carte**. Avant activation d'un canal, vérifier seuil, auto-recharge et limites dans `Agency Settings > Billing > Pricing/Wallet`. Les frais de téléphonie et AI ne disparaissent pas avec un forfait plateforme supérieur.

## 3. Hypothèses de consommation et formule

Socle initial envisagé par établissement/mois, **volume de planification non observé** : 50 SMS sortants, 20 entrants, 100 e-mails, 0 minute d'appel, 0 réponse Conversation AI, 0 minute Voice AI ; un numéro uniquement après qualification française. Variante chargée : 200 SMS sortants, 50 entrants, 300 e-mails, 30 minutes d'appel, AI toujours à 0 pour isoler le socle. Les prix France par segment/minute manquent : ces volumes ne se transforment **pas** en facture certaine. Pour tester la sensibilité, utiliser une enveloppe **arbitraire** `C=20 €` ou `C=60 €` par établissement/mois, regroupant numéro/communications/e-mail et frais variables non mesurés. Ce ne sont ni devis, ni plafonds garantis, ni coûts vérifiés. AI, hébergement, sauvegardes, temps de support et acquisition restent **hors enveloppe**.

Cours de comparaison seulement : [BCE, 21 décembre 2026](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html), 1 EUR = 1,0707 USD. Ainsi 97/297/497 USD valent approximativement **90,59/277,39/464,18 €** au cours de référence, avant frais/taxes. Le cours facturé peut différer. Pour les scénarios : `R = N × P` ; `MC_C = R − coût GHL converti − N × C`. **MC_C est une contribution partielle modélisée**, avant `F`, `S`, impayés, taxes, rémunération et acquisition ; elle n'est pas une marge nette. Plan retenu : Starter pour 1 établissement avec modèle+QA conservés (3 locations), Unlimited dès 3 établissements (modèle+QA+N > 3). Founder est exclu faute de besoin restreint confirmé.

### Contribution partielle si enveloppe hypothétique `C=20 €` par établissement

| Établissements N | Plan / GHL ≈ €/mois | P=149 € | P=199 € | P=249 € | P=299 € |
|---:|---|---:|---:|---:|---:|
| 1 | Starter / 90,59 | 38 € | 88 € | 138 € | 188 € |
| 3 | Unlimited / 277,39 | 110 € | 260 € | 410 € | 560 € |
| 5 | Unlimited / 277,39 | 368 € | 618 € | 868 € | 1 118 € |
| 10 | Unlimited / 277,39 | 1 013 € | 1 513 € | 2 013 € | 2 513 € |
| 20 | Unlimited / 277,39 | 2 303 € | 3 303 € | 4 303 € | 5 303 € |
| 50 | Unlimited / 277,39 | 6 173 € | 8 673 € | 11 173 € | 13 673 € |

### Contribution partielle si enveloppe hypothétique `C=60 €` par établissement

| Établissements N | Plan / GHL ≈ €/mois | P=149 € | P=199 € | P=249 € | P=299 € |
|---:|---|---:|---:|---:|---:|
| 1 | Starter / 90,59 | −2 € | 48 € | 98 € | 148 € |
| 3 | Unlimited / 277,39 | −10 € | 140 € | 290 € | 440 € |
| 5 | Unlimited / 277,39 | 168 € | 418 € | 668 € | 918 € |
| 10 | Unlimited / 277,39 | 613 € | 1 113 € | 1 613 € | 2 113 € |
| 20 | Unlimited / 277,39 | 1 503 € | 2 503 € | 3 503 € | 4 503 € |
| 50 | Unlimited / 277,39 | 4 173 € | 6 673 € | 9 173 € | 11 673 € |

Valeurs arrondies à l'euro après calcul ; chaque case couvre la combinaison N/P demandée. Pour un `C` réel différent, remplacer l'enveloppe et recalculer. Exemple : 3 établissements × 149 € = 447 € de recettes théoriques ; avec Unlimited ≈277,39 € et C=60 €, il reste **−10,39 € avant tous les autres coûts**. Le modèle montre donc une forte sensibilité au prix et à l'usage, sans conclure à une rentabilité.

## 4. Seuil de couverture des coûts **connus**

À `C=0`, le seul abonnement Starter ≈90,59 € est couvert par **un** établissement à chacun des quatre prix, et Unlimited ≈277,39 € par **deux** établissements à 149/199/249 €, **un** à 299 €. Mais l'hypothèse opérationnelle modèle+QA conservés impose Unlimited dès **trois établissements** ; le seuil économique inférieur n'est donc pas une permission de rester sur Starter. Avec C=20 €, Unlimited requiert théoriquement 3 établissements à 149 €, 2 à 199/249 €, 1 à 299 € ; avec C=60 €, 4 à 149 €, 2 à 199/249/299 €. Appliquer toujours le plus grand du seuil économique et du nombre de locations nécessaires. Ces seuils couvrent **uniquement GHL et l'enveloppe choisie**, pas l'activité NOVIA ; la rentabilité nette et le prix final restent ouverts.

**Décision budgétaire avant G1B.2 :** retenir un plafond d'usage, vérifier le prix/les capacités du numéro français, les tarifs SMS/voix réels, la facture prévisionnelle et le Wallet ; obtenir un devis d'hébergement/sauvegardes et mesurer le temps de support. Sans ces données, la réponse à « combien coûtera réellement le démarrage ? » est **0 € engagé aujourd'hui, abonnement d'essai potentiellement 0 USD, coûts d'usage possibles, puis 97 USD/mois minimum après essai si Starter suffit**. Aucun montant final TTC en euros n'est prouvable.
