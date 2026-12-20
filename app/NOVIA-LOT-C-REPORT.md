# NOVIA — Lot C : cockpit professionnel

20 décembre 2026. **Réalisé et qualifié dans son périmètre local fictif ; parcours Safari natif ciblé vérifié et défilement de l’accueil confirmé manuellement par le propriétaire.** Aucune disponibilité réelle de service n’est déduite de ce résultat.

## Traçabilité

- Branche : `sales/lot-c-pro-cockpit`.
- Base exacte : `e8544890b7ec7a90c2f58ff235143565a4c6f84c`, tête validée B/B.1, PR #9 conservée en brouillon, non fusionnée.
- Commit fonctionnel principal C : `5f49ee495612898906c93437c10b5760d6be5e03`, suivi d’un complément contextualisant les libellés pilote et la référence d’agenda inconnue. La PR C cible `sales/lot-b-sales-demo` pour isoler son diff. Le SHA final, l’identifiant de la PR et les contrôles de tête de livraison figurent dans sa description GitHub.
- Documents lus : rapport B, périmètre C, preuves B.1, roadmap, offre, intentions du domaine, contrats de profil/agenda/readiness et règles existantes de consentement/attribution.

## Ce qui est livré

L’accueil ouvre sur les priorités : présences inconnues à confirmer, messages humains, annulations/absences et créneaux à examiner. Les résultats financiers viennent ensuite. Chaque présence attend une déclaration explicite ; lire un rendez-vous après son heure ne le marque jamais absent.

Les cartes expliquent la proposition, sa raison, sa source, son statut et l’accord nécessaire. Reprendre/rendre la main utilise les intentions existantes, avec verrou pendant l’écriture et erreur visible. Refuser SmartFill ferme réellement la proposition via `keepSlotFree`, sans fabriquer de réservation. Accepter dans la démo utilise l’acceptation simulée existante du moteur ; le mode pilote ne promet aucun envoi ni réservation externe. Planity ou une autorité non vérifiée bloque le lancement depuis le panneau C.

La provenance des rendez-vous est distinguée de leur date de dernier changement. `bookedAt` n’est jamais utilisé comme date de synchronisation. Une origine ou fraîcheur absente reste à vérifier. L’agenda de référence est unique ; une copie Planity n’est pas déclarée disponible en temps réel.

L’observateur de lecture du client pilote rend visibles chargement, actualisation, erreur et nouvelle tentative. Il conserve les dernières données reçues et l’heure du dernier contrôle NOVIA après échec ; cette heure ne certifie pas Planity. Il réutilise le transport existant, sans modifier l’API ou l’authentification.

Les panneaux partagés ont un bouton Fermer, la gestion d’Échap, une boucle clavier et un retour de focus. Les commandes de démonstration conservent leur propre gestion accessible. Le français des vues C est clarifié ; les huit domaines restent dans une vision repliable, avec leurs limites, sans transformer l’accueil en page commerciale.

La revue finale contextualise aussi les libellés des vues liées : le pilote ne prétend plus que ses réglages/données ne vivent que dans la démo locale ; une réponse enregistrée reste sans envoi, et un agenda d’autorité inconnue reste à confirmer. Les réglages n’annoncent plus un éditeur de prestations de production absent de cet écran. Ce complément est uniquement de présentation, puis entièrement requalifié sur la tête finale.

Après déverrouillage du Mac, le contrôle natif a également révélé l’ancien libellé « Gagné par NOVIA » dans le panneau d’aide. `domain/kpi.ts` et sa documentation emploient désormais « Attribué à NOVIA ce mois », sans « grâce à NOVIA » ni promesse de disponibilité d’un créneau. Il s’agit uniquement des textes explicatifs : aucune formule, règle financière, attribution ou donnée n’est modifiée. Les captures natives 27 et 29 montrent la correction.

## Concordance avec le cahier des charges

| Exigence | État | Preuve / limite |
|---|---|---|
| Priorités de l’accueil | Satisfaite | Quatre accès directs ; messages humains et opportunités distincts ; cartes de présence sans absence déduite de l’heure |
| Vide / chargement / erreur / données à vérifier | Satisfaite, portée précisée | Cas vides joués en navigateur avec un état synthétique vide ; observateur de lecture et rendu chargement/erreur testés en unités. Pas de nouvelle qualification navigateur d’un compte pilote authentifié en panne réseau |
| Action, raison, source, statut, accord et conséquences | Satisfaite | Cartes d’accueil, suivis et panneau SmartFill ; erreurs d’écriture visibles. La reprise humaine est le moyen existant de suspendre Recovery ; aucun faux refus cliente ajouté |
| Moteur existant, STOP, contrôle humain | Satisfaite | Aucune modification `core`, `engine`, providers, API ou sécurité ; tests STOP et retour humain ; actions via intentions existantes |
| Potentiel / réservé / confirmé | Satisfaite | Jour : 295 € réservé et 35 € confirmé ; historique des opportunités : 80 € potentiel ; novembre 2026 : 245 € attribué dont 0 € confirmé. Les périodes ne sont pas comparées |
| Preuves et non-double comptage | Satisfaite | Règles financières inchangées ; réservé jamais encaissé ; paiement fictif/déclaré explicitement indiqué ; tests d’attribution et reset conservés |
| Agenda / source / fraîcheur / Planity | Satisfaite dans le contrat actuel | Provenance, dernier fait enregistré et inconnues visibles ; aucune connexion ou disponibilité Planity temps réel. Horodatage d’import/synchronisation absent du modèle actuel |
| Responsabilités de communication | Préparation visuelle satisfaite ; application détaillée hors C | Le rappel externe connu est lu du profil ; confirmations/reports/annulations restent à confirmer. Aucune nouvelle activation ni matrice opérationnelle prétendue |
| Vocabulaire et huit domaines | Satisfaite | Actions en français ; vision avec domaines futurs à développer ; mode Présenter NOVIA distinct conservé |
| Desktop / mobile 393 / 320 / Chrome / WebKit | Satisfaite | 72 contrôles, six configurations ; boutons, focus/panneaux, débordements, gestes tactiles, agrandissement CSS 200 % sur desktop et contraste ciblé |
| Safari iPhone 16 natif | Parcours ciblé vérifié ; réserve sur le défilement de l’accueil levée | Après déverrouillage : reset, priorités, conversation/reprise humaine, saisie et clavier logiciel, SmartFill refus/acceptation, fermeture tactile/Échap, agenda, périodes et aide. Le défilement clavier est vérifié par l’agent. À la question sur le glissement manuel de l’écran « Bonjour Léa », le propriétaire confirme : « Oui, le contenu défile ». Ce dernier contrôle est une confirmation humaine, pas un test automatisé |
| Démo historique, sept scènes B.1, KPI/reset | Non-régression exigée et preuves séparées | Voir les résumés navigateur indexés dans `qa/lot-c/README.md` ; aucune réécriture du moteur commercial B.1 |
| Branche et PR distinctes, conservation | Satisfaite | Base B documentée, aucune fusion ; branches A/B/Planity/P3.5 préservées |

## Validation et preuves

Les résultats de la version fonctionnelle sont conservés dans `qa/lot-c/` : **TypeScript PASS**, **builds démo, pilote et serveur PASS**, **300/300 tests PASS**, 26 fichiers, zéro ignoré/échoué. Parmi ces tests : 44 intégrations PostgreSQL réelles (migrations, persistance, authentification, isolation, ordonnanceur, restauration et P3), six contrôles serveur supplémentaires, les scénarios métier et les dix tests C ajoutés. Aucun test retiré, assertion désactivée ou remplacement de PostgreSQL par un mock.

Les contrôles C font **72/72 PASS** : 12 par configuration, Chrome/WebKit à 1440×1000, 393×852 et 320×740. Le contraste calculé du texte explicatif sur la carte contrôlée vaut 8,18:1 ; ce contrôle ciblé n’est pas un audit WCAG intégral. Zéro erreur JavaScript, tentative externe ou requête backend dans ces contextes de démo. Les autres replays et les journaux de livraison sont indexés dans le README des preuves et dans la PR ; ils doivent tous être verts avant livraison.

Les captures JPEG conservent les écrans principaux et le premier écran mobile lisible. Les premières tentatives sont conservées séparément : initialisation du stockage fictif, différence `innerText` des montants et mise en forme ont été corrigées avant les preuves finales. Ces tentatives ne sont pas des validations vertes de la tête finale.

Le moteur Node 25 installé reste inutilisable (bibliothèque dynamique manquante). Node 24.20.0 installé est utilisé par commande ; PostgreSQL 16.16 est lancé temporairement en local. L’exécution locale autorisée résout la restriction macOS de mémoire partagée sans modifier les protections ou la suite. Les navigateurs sont exécutés successivement. Aucune suppression de cache, projet, base, capture ou donnée personnelle dans C ; l’autorisation antérieure de suppression du seul cache npm appartenait à B.1.

## Limites encore ouvertes et Lot D

Le cockpit ne connecte aucun transport et ne livre ni autonomie SmartFill réelle, ni synchronisation Planity, ni nouveaux modules Reputation/Referral/Campaigns. Le profil garde ses inconnues ; la matrice détaillée de responsabilité et l’horodatage précis des sources demanderont des contrats et tests dédiés. Le parcours natif et la confirmation manuelle du défilement de l’accueil sont décrits dans `qa/lot-c/native-iphone16/README.md`. Aucun test sur un iPhone physique ou audit VoiceOver complet n’est déduit de ces contrôles ; Chrome/WebKit mobile reste une preuve séparée.

Le prochain périmètre proposé est décrit dans `NOVIA-LOT-D-SCOPE.md` : configuration professionnelle guidée/reprenable, identité/prestations/horaires, niveaux de preuve, agenda unique, responsabilités sans fausse activation, textes/FAQ approuvés, import/consentements et synthèse de readiness reliée au cockpit. **Aucune fonction D n’est développée dans C.**

**Budget engagé : 0 €. Aucun compte client réel, donnée cliente réelle, service payant, intégration Google/Planity/GHL, téléphonie, SMS, paiement ou déploiement. STOP avant Lot D, toute fusion et toute dépense. Validation du propriétaire attendue.**
