# NOVIA — Modèle économique de travail

Document de décision du Lot A. Les prix sont des hypothèses commerciales, pas des tarifs adoptés.

## Modèle recommandé

Une offre principale par établissement : abonnement mensuel pour le produit et l'accompagnement courant, complété si nécessaire par des frais de mise en place. Les options restent peu nombreuses : Voice quand une téléphonie réelle sera disponible, et coûts de communication facturés séparément lorsque les fournisseurs seront activés.

Cette structure vend un service accompagné par NOVIA, pas un accès brut à GHL ou à une console technique.

## Hypothèses illustratives à valider

Pour rendre les ordres de grandeur comparables, le tableau utilise uniquement une hypothèse de travail :

- abonnement de référence : **149 € HT/mois par établissement** ;
- mise en place de référence : **290 € HT une fois** ;
- temps d'onboarding estimé : 3 h ;
- valorisation interne du temps : 40 €/h ;
- support courant estimé : 0,5 h/client/mois, soit 20 €/client/mois ;
- infrastructure partagée : 30 € HT/mois à petite échelle, montant non vérifié et sans dépense autorisée ;
- communications et prestataires réels : inconnus et exclus des calculs ;
- GHL, messages, téléphonie, infrastructure réelle, acquisition commerciale, support exceptionnel, administration et rémunération du fondateur : exclus ou inconnus ;
- TVA et impôts : exclus.

Ces hypothèses ne doivent pas être codées ni présentées à une prospecte comme prix final.

## Simulation de capacité

| Établissements | CA abonnements / mois | Temps support estimé | Infrastructure partagée hypothétique | Contribution avant autres coûts variables |
|---:|---:|---:|---:|---:|
| 1 | 149 € | 20 € | 30 € | 99 € |
| 5 | 745 € | 100 € | 30 € | 615 € |
| 10 | 1 490 € | 200 € | 35 € | 1 255 € |
| 20 | 2 980 € | 400 € | 50 € | 2 530 € |
| 50 | 7 450 € | 1 000 € | 100 € | 6 350 € |
| 100 | 14 900 € | 2 000 € | 180 € | 12 720 € |

La contribution est seulement `abonnements - support estimé - infrastructure hypothétique`. Elle n'est pas une marge nette : elle ne comprend ni communication, prestataires, onboarding, vente, administration, taxes ou incidents.

## Sensibilité de l'abonnement

Les mêmes charges partielles retenues donnent une lecture différente selon le prix. Ces scénarios sont illustratifs, non vérifiés et non validés : le support reste à 20 €/client/mois et l'infrastructure partagée à 30 €/mois pour comparer les scénarios à petite échelle.

| Hypothèse d'abonnement | 1 établissement | 5 établissements | 10 établissements | Lecture |
|---:|---:|---:|---:|---|
| 99 € HT/mois | 49 € | 445 € | 760 € | Position d'entrée ; sensible au temps d'accompagnement |
| 149 € HT/mois | 99 € | 615 € | 1 255 € | Hypothèse de référence actuelle |
| 199 € HT/mois | 149 € | 865 € | 1 755 € | Position accompagnée plus forte |

Les montants des colonnes sont une contribution partielle (`abonnements - support estimé - infrastructure hypothétique`), jamais une rentabilité nette. Les frais de mise en place de 290 € sont également une hypothèse ; ils ne sont pas inclus dans les contributions mensuelles.

## Mise en place

Avec l'hypothèse de 290 € facturés et 120 € de temps interne estimé, la contribution initiale illustrative serait de 170 € par établissement avant autres coûts. Le temps réel doit être mesuré sur plusieurs configurations avant de fixer un forfait.

## Seuil de rentabilité indicatif

Avec 180 € de frais fixes mensuels hypothétiques et 20 € de support par client, l'abonnement de 149 € couvre **indicativement les charges partielles retenues** dès le deuxième établissement (`2 × (149 - 20) = 258 €`). Ce n'est pas un seuil de rentabilité réel : GHL, messages, téléphonie, infrastructure réelle, acquisition commerciale, support exceptionnel, administration, rémunération et fiscalité ne sont pas inclus. Il doit être remplacé par les coûts réels et le temps réellement consommé.

## Coûts vérifiés, estimés et inconnus

| Catégorie | Statut |
|---|---|
| Aucun coût cloud engagé aujourd'hui | Vérifié : aucune ressource Scaleway payante créée |
| Devis PostgreSQL/stockage relevé précédemment | Observé dans la console, mais non commandé ; à revalider avant toute dépense |
| Serverless, registry, secrets, sauvegardes et trafic | Tarifs publics ou estimations conditionnelles documentés dans `PILOT-INFRA-COSTS.md` ; non facturés |
| SMS, e-mail, téléphonie, Planity, GHL, paiement | Inconnus tant qu'aucun prestataire n'est choisi et activé |
| Temps d'onboarding et support | Estimations internes à mesurer |
| Coût de vente et acquisition | Inconnu ; aucune acquisition engagée |
| GHL, messages, téléphonie et autres prestataires | Non inclus ; aucun abonnement ni usage réel engagé |
| Support exceptionnel, administration et rémunération | Non inclus ; à mesurer dans le fonctionnement réel |

## Décisions à valider avant un tarif

Le prix définitif dépendra du temps d'installation, du niveau de support promis, du canal utilisé, des coûts par établissement et du positionnement souhaité. Le Lot A prépare le modèle ; il ne choisit pas encore les montants définitifs.
