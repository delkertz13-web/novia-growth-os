# Safari natif — Lot D, 21 décembre 2026, complété le 22 décembre

**Parcours ciblé qualifié**, avec confirmation humaine du glissement tactile le 22 décembre. App Simulator, iPhone16, iOS26.2, Safari. Sources applicatives identiques à la tête qualifiée `87da57d`, puis bancs requalifiés sur `9513c47`. Aucune modification du produit ; ajout d’un banc natif séparé uniquement.

## Observations et preuves

| Vérification réalisée | Capture / résultat |
|---|---|
| Mode autonome sélectionné et sauvegardé | [01](01-parcours-autonome.png) |
| Défilement au clavier, contenu et actions de bas de page accessibles | [03](03-defilement-clavier.png), différent de la tentative de geste 02 sans déplacement |
| Mode accompagné, même profil ; bouton Étape suivante | [04](04-mode-accompagne.png), [05](05-etablissement.png) |
| Saisie accentuée, champ actif visible | [06](06-saisie-clavier.png), [11](11-secteur-texte.png) |
| Clavier logiciel iOS, champ visible et fermeture par validation | [12](12-clavier-logiciel.png) ; option temporaire du simulateur uniquement |
| Enregistrement du nom et du secteur estimé | [09](09-identite-sauvegardee.png), [14](14-bloc-enregistre.png) ; valeurs confirmées dans `result.json` |
| Rechargement puis reprise sur les prestations, nom persisté dans l’en-tête | [15](15-prestations.png), [16](16-reprise-apres-rechargement.png) |
| Sélecteur natif d’étape et quatre choix d’agenda | [17](17-navigation-native.png), [19](19-choix-agendas.png) |
| Brouillon d’agenda protégé avant navigation, panneau et Échap | [20](20-agenda-brouillon.png), [21](21-protection-brouillon.png), [23](23-fermeture-echap.png) |
| Agenda externe réellement sauvegardé | [24](24-agenda-enregistre.png), état final `external/verified` confirmé côté API |
| Responsabilités inconnues et garde expliquée, lisibilité | [25](25-responsabilites.png), [26](26-responsabilites-controles.png) |
| Reputation A/B/C et limites explicites | [27](27-reputation.png), [28](28-reputation-abc.png) |
| Synthèse : informations manquantes, plafond observation, aucune activation | [30](30-synthese-chargee.png) |
| Entrée `/pro/configuration` sans étape → dernière étape mémorisée synthèse | [31](31-reprise-entree-generale.png) |

La capture 22 montre le panneau après Tab ; l’outil n’expose pas le focus DOM natif, donc aucune preuve complète de boucle de focus native n’en est déduite. La boucle est vérifiée automatiquement dans Chrome/WebKit. Les captures 07/08 et 10 sont des positions intermédiaires ; 09 et 11/14 prouvent les états réellement obtenus. La capture 29 montre un retour à l’accueil après une saisie d’adresse mal transmise par l’outil ; la saisie séparée puis la validation de l’URL correcte ont bien ouvert la synthèse en 30. Aucun de ces états intermédiaires n’est présenté comme un succès.

## État final réel et protocole

[result.json](result.json) : état PASS, nom `Institut synthétique Safari`, secteur `Esthétique synthétique Safari` encore **estimated**, mode **assisted**, étape **synthese**, agenda **external/verified**, zéro message. [Journal natif](native-qualification.log) : un test dédié passé, incluant la vérification des valeurs après les interactions, le rejet d’un accès API sans session et le refus de réutiliser le lien de transfert de session.

Le banc `server/test/qa/native.qa.ts` lancé avec `vite.native-qa.config.ts` est opt-in et distinct des 316 tests automatiques. Il crée un vrai PostgreSQL temporaire, un serveur HTTP lié à localhost et des sessions synthétiques obtenues par le protocole WebAuthn de test existant. Comme l’ajout de cookies de Playwright, une URL locale aléatoire à usage unique transfère la session existante vers Safari puis redirige vers le vrai écran ; ce point d’entrée n’existe que dans le banc de tests, jamais dans le serveur produit. Le cookie reste HttpOnly. Aucun compte réel, compte Apple, envoi ou dépense.

Le fichier de connexion privé et son lien ne sont pas livrés. Après le contrôle, le banc ferme le serveur et détruit sa base temporaire, rendant la session inutilisable. Pour reproduire : build pilote puis `NOVIA_REQUIRE_PG=1 NOVIA_NATIVE_QA=1 NOVIA_NATIVE_OUTPUT=<nouveau dossier temporaire> TZ=Europe/Paris node node_modules/vitest/vitest.mjs run -c vite.native-qa.config.ts`, avec Node24 ; ouvrir localement le lien du fichier privé, effectuer le parcours synthétique décrit par les assertions puis créer le fichier `finish` du banc. Ne pas utiliser un compte ou une base réelle.

La première tentative du banc a été arrêtée avant ouverture de la session native : le clavier français du simulateur transformait les tirets/underscores de l’URL. Le lien du banc utilise désormais un chemin alphanumérique ; aucune règle de sécurité du produit n’a été modifiée. [Journal de cette tentative](first-harness-attempt.log) conservé comme échec intermédiaire, pas comme réussite.

La première requalification après ajout du banc natif a donné 315/316 : le garde-fou d’absence de transport sortant classait `server/qa/native.qa.ts` comme un fichier serveur et signalait ses requêtes de test. [Journal conservé](guards-intermediate.log). Les trois bancs ont été déplacés sous `server/test/qa/`, le répertoire de tests déjà exclu du périmètre de production, et leurs configurations explicites actualisées. Aucun changement de la règle, des assertions ou du build produit ; aucune requête de test dissimulée dans le runtime. Les 316 tests et les 337 contrôles sont ensuite rejoués sur la tête corrigée.

## Limites

- **Glissement tactile confirmé humainement le 22 décembre** : à la question sur l’écran « Vérification finale » du Lot D, le propriétaire répond « Oui, le contenu défile ». [Attestation](owner-confirmation.md). La commande de glissement de l’outil n’avait pas déplacé le contenu ; Space le fait défiler, preuve 03. Aucun succès automatisé du geste ni confirmation C n’est réutilisé pour D.
- Création/connexion par passkey dans Apple/Safari non qualifiée par ce banc ; la session vient de l’authentificateur de test et de la vraie API.
- Pas d’iPhone physique, audit VoiceOver complet, preuve de boucle de focus native ou revue des quatorze étapes dans tous leurs états. Chrome/WebKit et les tests serveur restent des preuves complémentaires séparées.

Budget 0 €. PR #11 reste en brouillon. STOP avant E1, fusion, dépense et intégration réelle.
