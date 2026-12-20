# Qualification Safari native — iPhone 16

20 décembre 2026, reprise après déverrouillage explicite du Mac par le propriétaire. **Parcours ciblé vérifié ; défilement de l’accueil confirmé manuellement par le propriétaire.**

## Environnement et portée

Xcode Simulator, iPhone 16, iOS 26.2, appareil `47C861D3-E48E-485C-AC10-86F4C2124220`, Safari intégré. URL locale exacte `http://127.0.0.1:4173/pro`. La première ancienne adresse erronée `127.0.0.0` a été remplacée et le nouveau cockpit effectivement chargé. Aucun ancien écran en cache n’est une preuve de C.

Contrôle par l’interface réelle du simulateur avec captures de sa fenêtre complète. Les données sont celles du scénario fictif ; le reset public est utilisé avant les décisions et à la fin. Aucune donnée cliente réelle ni message envoyé. Pas d’inspection DOM native disponible dans l’arbre d’accessibilité de Simulator ; ce contrôle visuel ne remplace ni les assertions Playwright ni un audit d’accessibilité complet.

La tête initiale est `4e2daed`. Le seul complément fonctionnel découvert ici concerne les textes de `domain/kpi.ts` (attribution, absence d’encaissement, agenda à vérifier), pas les calculs. Le build corrigé a été rechargé dans Safari avant les captures 27–32. Le code qualifié est `7a1ee9b9377dda88727f6147d9112926094b3ba9` ; la clôture ultérieure de la confirmation humaine est uniquement documentaire. Ces deux références et les replays après commit figurent dans la PR #10.

## Contrôles observés

| Contrôle | Résultat observé | Captures |
|---|---|---|
| Chargement et reset public | Nouveau cockpit ; 2 présences inconnues, 3 messages humains, 2 suivis et 1 créneau après reset ; fermeture tactile des commandes | 01, 02, 32 |
| Accès par priorité | Le lien Messages amène la section concernée ; conversation de Nora réellement ouverte | 03, 04 |
| Contrôle humain | La reprise met la conversation en pause, sans réponse automatique affichée ; aucun envoi déclenché | 05–07 |
| Clavier et lisibilité | Saisie matérielle « Message fictif QA », focus du champ visible ; clavier logiciel affiché, champ et bouton au-dessus du clavier ; brouillon quitté sans envoi | 07, 10 |
| SmartFill ouvert / fermé | Explications, source, accord et deux choix visibles ; Échap ferme le panneau | 12, 13 |
| Refus | « Proposition fermée : aucun nouveau rendez-vous » après le vrai choix Garder libre | 14 |
| Acceptation après reset | 8 éligibles, 5 contactables, 1 réservation fictive Emma ; STOP, absence d’accord et main humaine dans les exclusions | 15 |
| Agenda et responsabilités | Lien vers vendredi 20 novembre ; une seule référence NOVIA, scénario fictif, confirmations/reports encore à confirmer | 16, 17 |
| Présence inconnue | Aucun statut d’absence déduit de l’heure ; les cartes Julie/Chloé demandent une déclaration | 20 |
| Périodes / preuve | Après SmartFill : 35 € potentiel, 695 € réservé et 635 € confirmé en novembre ; 885 € confirmé pour tout l’historique ; preuves fictives explicites | 21, 22, 23 |
| Indicateurs du cockpit | Jour inchangé 295 € réservé / 35 € confirmé ; historique potentiel 35 €, attribution mensuelle 290 €, pas de comparaison de périodes | 24 |
| Aide financière corrigée | « Valeur des rendez-vous du jour » et « Attribué à NOVIA ce mois » ; réservé ≠ payé ; aucune causalité ou disponibilité Planity présumée | 27, 29 |
| Panneaux au clavier | Échap et activation clavier ferment ; Maj+Tab permet d’atteindre le dernier bouton et la fin du contenu ; Tab reste dans le panneau (position DOM exacte vérifiée séparément en WebKit automatisé) | 28–30 |
| État final | Reset public effectué ; potentiel revenu à 80 € et compteurs d’accueil revenus à 2/3/2/1 | 31, 32 |
| Défilement manuel de l’accueil | À la question demandant de faire glisser la page de l’écran « Bonjour Léa » dans Safari du simulateur iPhone 16, le propriétaire répond : « Oui, le contenu défile » | Confirmation dans la conversation le 20 décembre 2026 ; pas de nouvelle capture ni de test automatisé inventé |

## Limites exactes

Les glissements `drag`/`scroll` envoyés par l’outil de contrôle natif n’ont pas produit le défilement attendu : un glissement sur une ligne a été interprété comme un clic ouvrant sa fiche. Le défilement par la touche Espace fonctionne dans Safari. Un diagnostic local indépendant vérifie aussi que l’ouverture de l’agenda depuis SmartFill ne laisse pas `body.style.overflow` verrouillé dans Chrome ; une tentative de `mouse.wheel` en WebKit mobile est refusée par Playwright, ce qui ne prouve aucun défaut de l’application. Le propriétaire a ensuite confirmé manuellement le défilement de l’accueil : **réserve levée pour ce contrôle précis**. Cette confirmation n’est pas assimilée à un glissement automatisé réussi, ni étendue à tous les écrans.

Pas de nouvelle mesure automatique de largeur DOM, de réseau système Safari ou de focus DOM natif. Le zéro erreur JS / accès externe des preuves automatisées ne s’étend pas à une inspection réseau complète de Simulator. Pas de parcours B.1 complet, de compte pilote authentifié, d’iPhone physique ou de test VoiceOver natif dans ce complément.

## Lecture des fichiers intermédiaires

Toutes les captures sont conservées. 05–06 montrent la reprise humaine et des essais de collage avant la saisie effective en 07 ; 08 n’établit pas à lui seul un focus sur le bouton. 09 précède le vrai affichage du clavier logiciel en 10. 18 illustre la tentative de défilement sans succès ; 19 est la fiche ouverte par un glissement interprété comme clic. 25 n’a pas encore ouvert l’aide ; 26 montre les anciens textes, remplacés en 27/29. 28 montre la fermeture par activation clavier, pas la fin du panneau. Aucune de ces images intermédiaires n’est transformée en assertion positive non observée.

Budget 0 €. Aucun changement moteur, STOP, formule financière, API, authentification ou provider. Aucun démarrage D, fusion ou dépense.
