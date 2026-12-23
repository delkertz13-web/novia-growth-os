# NOVIA — Lot G1A — Préparation exécutable GHL FIRST

**23 décembre 2026.** Branche `strategy/g1a-ghl-preparation`, base G0 vérifiée `3b30b7427be92e12630e244fd4682ff7e155b0fa`, livraison qualifiée `9dbf75ac824fd4adef017bd46688156df849bd9c`, [PR #15 en brouillon](https://github.com/delkertz13-web/novia-growth-os/pull/15) ; G0 est validé documentairement par le propriétaire. Budget engagé **0 €**. Aucun compte GHL activé, abonnement, secret, contact client, SMS, e-mail, appel, paiement, intégration ou fusion. Les branches A–E2, Planity et G0 restent conservées.

## Livré

1. [Pack de configuration](NOVIA-G1A-GHL-CONFIG-PACK.md) `g1a.1` : location modèle, rôles, agenda/service **fictifs**, pipeline, dictionnaire de champs/tags/custom values, collecte et dédoublonnage, brouillons de textes/FAQ et mapping du cockpit.
2. [Recettes W01–W12](NOVIA-G1A-WORKFLOW-RECIPES.md) : W01–W04 détaillés et priorisés ; W05 Satisfaction avec note 1–10 liée à une prestation attestée, W09 Réputation et W08 Parrainage spécifiés ; W06–W07/W10–W12 préparés. Le parcours historique d'invitation Google selon note 7–10 est **conservé en simulation et bloqué pour publication** ; la variante neutre ne filtre pas selon la note. Avis et récompense de parrainage sont indépendants.
3. [Checklist snapshot](NOVIA-G1A-SNAPSHOT-CHECKLIST.md) : actifs à capturer, exclusions, import et requalification dans une seconde location synthétique.
4. [Contrats de passerelle](NOVIA-G1A-GATEWAY-CONTRACTS.md) : autorisation par établissement, objets GHL candidats, commande unique, journal/idempotence, webhooks, erreurs, fraîcheur et interdiction du double moteur.
5. [Matrice de tests](NOVIA-G1A-TEST-MATRIX.md) et [simulateur strictement local](src/ghlFirst/simulator.ts) avec [9 tests](src/ghlFirst/simulator.test.ts). Aucun client HTTP ni import dans le cockpit/runtime ; les anciens providers GHL restent `not_connected`.
6. [Runbook d'installation](NOVIA-G1A-INSTALLATION-RUNBOOK.md) écran par écran, avec dépendance, preuve et coût éventuel ; l'essai standard affiché est [14 jours](https://www.gohighlevel.com/pricing), 30 jours seulement si confirmation effective.

## Qualification sur la tête G1A

| Contrôle | Résultat |
|---|---|
| TypeScript client + serveur | **PASS** avec Node 24 installé localement. Le Node 25 du chemin par défaut échoue avant toute commande à cause de `libsimdjson.30.dylib` manquante ; aucun paquet installé. |
| Builds démo, pilote, serveur | **PASS**. Avertissement non bloquant de Vite sur une future évolution du loader de configuration. |
| PostgreSQL16 réel, base jetable en mémoire, suite complète | **363/363 tests, 34/34 fichiers, aucun ignoré**, [journal final](qa/g1a/test-pilot-final.log). La première tentative depuis l'environnement restreint a échoué avec `EPERM` sur la connexion locale ; le passage autorisé sur le même serveur temporaire est vert. |
| Nouveaux tests G1A ciblés | **9/9**, inclus dans les 363. Isolation de location et rôle, mapping/fraîcheur, intention unique, STOP/humain, rappels obsolètes après report/annulation, événements rejoués/tardifs, conflit de créneau, timeout incertain, note/alerte, avis/parrainage et classification des erreurs. |
| Navigateur/cockpit | Aucun écran modifié ; aucune nouvelle qualification visuelle revendiquée. Les replays E2 historiques restent des preuves de la tête E2, pas de l'intégration GHL. |
| GHL réel | **NON TESTÉ / NON ACTIVÉ**. Aucun API scope, webhook, workflow, snapshot, lien d'avis, coût SMS ou comportement de calendrier GHL qualifié. |

La base de test en mémoire ne modifie aucune base utilisateur. Le banc G1A utilise des Maps et événements déjà marqués « signature vérifiée » : il **ne prouve pas** la signature cryptographique, une transaction durable, un verrou distribué, le délai de GHL ou l'exécution d'un envoi. Le seuil de fraîcheur 5 min et le plafond d'invitation 90 jours sont des **paramètres de simulation**, à approuver ou remplacer. La suite actuelle préserve l'existant mais ne démontre aucun raccordement GHL.

## Décisions et inconnues à résoudre avant G1B

- Choisir un plan offrant réellement les scopes nécessaires et confirmer la durée d'essai, les taxes et les coûts français de téléphonie/SMS/AI ; [coûts G0](NOVIA-GHL-COSTS.md). Aucune rentabilité nette n'est calculée.
- Qualifier dans une location synthétique la lecture du calendrier, les statuts, la concurrence et les sorties des workflows après STOP, report, main humaine et réponse ; si une garde critique ne tient pas, le workflow reste désactivé.
- Vérifier le mapping d'une enquête GHL 1–10 à un RDV précis. Le [trigger Survey Submitted](https://help.gohighlevel.com/support/solutions/articles/155000003259) ne donne pas à lui seul une lecture complète des réponses ; une réponse SMS numérique libre doit être testée séparément.
- L'[API de lecture des avis](https://marketplace.gohighlevel.com/docs/ghl/reputation/list-reviews/index.html) ne documente pas de `contactId` CRM garanti dans son retour : historique et rapprochement restent `UNKNOWN` sans preuve. Le clic sur un lien ne démontre pas un dépôt.
- Le parcours historique « bonne note → invitation Google » ne peut pas être publié : [Google interdit la sollicitation sélective des avis positifs](https://support.google.com/contributionpolicy/answer/7400114). Valider la variante neutre, sans récompense liée à l'avis.
- Réconcilier l'ancien contrat des `src/providers/ghl` (GHL simple transport) avec la nouvelle autorité GHL FIRST avant toute composition runtime ; aucune migration silencieuse.
- Retirer/renouveler les informations de connexion en clair présentes dans la formation originale, sans les réutiliser ; aucune n'est copiée dans G1A.

**État final : préparation locale qualifiée, installation GHL non commencée. STOP avant G1B, activation, toute dépense, intégration réelle ou fusion.**
