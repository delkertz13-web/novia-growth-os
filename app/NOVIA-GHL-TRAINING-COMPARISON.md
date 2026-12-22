# NOVIA — G0 — Formation Marlon et décisions produit

La page [« Marlon - À préparer avant le deuxième appel »](https://app.notion.com/p/3f8fd530b33580399343dc00f177af35) a été retrouvée et lue le 22 décembre 2026. Elle était inaccessible au [pack du 3 novembre](../docs/00_CONTEXT/SOURCES_AND_DECISIONS.md). Elle indexe des vidéos Loom, Miro et des Google Docs de configuration ; elle décrit un apprentissage d'agence IA autour de GHL, pas une spécification NOVIA ni la preuve d'un compte/snapshot NOVIA actif.

## Ressources effectivement consultées

| Source de formation | Contenu accessible et recoupé | Limite |
|---|---|---|
| [Page Notion](https://app.notion.com/p/3f8fd530b33580399343dc00f177af35) | Index des étapes, vidéos, documents et mention d'un snapshot d'exemple | Les liens ne prouvent pas que le snapshot soit accessible ou testé. |
| [Loom Avis et Parrainage 1](https://www.loom.com/share/394dc05c43774f00bab1cbc97832637f) | Page et début de transcription accessibles : campagne SMS, note 1–5, avis et parrainage | Vidéo de 1 h 07 ; transcription intégrale non revue en G0. Les détails ci-dessous viennent du document associé. |
| [Loom Réactivation](https://www.loom.com/share/5f1af1a1625440fa918f1df95087f42c), [Voice](https://www.loom.com/share/979ca71cbe8d438a84385dbf9187db8d), [Conversation AI](https://www.loom.com/share/87f47f3d5e7a4513ac6dfe7cee60d965) | Pages et introductions de transcription accessibles ; le formateur mentionne le consentement SMS pour la réactivation, les limites de Voice en 2025 et l'intégration formulaire/calendrier/chatbot sur site avec accord du client | Vidéos longues, transcriptions complètes non revues ; limites 2025 non extrapolées à GHL 2026. |
| [Ressource avis/parrainage](https://docs.google.com/document/d/1zCeY-lCKv1NSAu1yobe9degke1RgHq1OlxU73h7z8Zk/edit) | Tags, pipeline, custom values, campagne d'avis et tunnel de parrainage | Exemple de salle de sport à reconfigurer ; textes non approuvés pour NOVIA. |
| [Suivi client parrainage](https://docs.google.com/document/d/1QepRRgEIv7Ww0olfY3Gsz0YSeGyZjkifmKBInfTkZbM/edit) | Pipeline parrainage, calendrier d'essai, rappels, annulation/no-show, statut professionnel | Nombreuses relances d'exemple, aucune preuve de consentement ni d'efficacité. |
| [Réactivation](https://docs.google.com/document/d/16u0LUsdviylotNrQ2zbUMNgJaJZjrDN8zcYDRMj1_fk/edit) | Pipeline/calendrier de campagne, variantes avec/sans Conversation AI, tags, messages | Offres, durée, urgence et fréquence propres à l'exemple, non validées NOVIA. |
| [Voice AI](https://docs.google.com/document/d/14-v85TMie1U-ULUB6AN6ucOEGsLV9AGKVGAfTu2R_iY/edit) | Agent pour appels manqués, base FAQ, lien de réservation post-appel, escalade, champs de suivi | Base de connaissance fictive de salle de sport ; aucun numéro/agent NOVIA. |
| [Conversation AI](https://docs.google.com/document/d/1t2cf8z-_CqVCxkBued6VAVI3KfDtDtA41Rof8SqKZB4/edit) | Bots SMS/web, FAQ, escalade, réservation, widget et notifications internes | Consentement du formulaire mélangé ; règles à refaire par finalité. |
| [Test de workflows/dashboard](https://docs.google.com/document/d/1Sti43-YJSd6d73dOEn6DYZlrkzO1IKRZ6kLWDbc6YI0/edit) | Grille de test avec tags, opportunités, réglages, questions et données de valeur | Modèle vierge, aucun résultat de test ni dashboard livré. |
| [Intégration de site](https://docs.google.com/document/d/1fc-e9yXLfhAu2hOboI7E5xCGslBMbMZgYBdwwUs41OM/edit), [liste d'offres](https://docs.google.com/document/d/1Q3OCh0_v2XmjeIgCQ7oVcGJBCR2UM4JNQqc2NoSq4bg/edit) | Procédure d'embed formulaire/calendrier/chatbot et catalogue d'idées commerciales | Ce sont des recettes de formation, sans preuve de performance SEO/conversion ni autorisation de modifier un site client. |
| [Numéro français](https://docs.google.com/document/d/18zoFxfaV3Qx1ceYnwG5toQF3NXREb_Tvmwn_AGXncNA/edit) | Guide historique de bundle réglementaire et commande de numéro | Procédure 2025 à revérifier officiellement ; G0 n'achète rien et n'utilise aucun identifiant de la formation. |

Les autres Loom/Miro et documents de la page index ont été repérés mais **pas examinés intégralement** : formation de niche, entreprise, réglementation, infrastructure, vidéo avis partie 2, prospection et leurs ressources. L'accès aux pages d'index est confirmé ; leur contenu complet n'est pas attesté par ce rapport. Aucun élément non lu n'est utilisé comme preuve.

## Comparaison orientée décisions

| Sujet | Formation originale | NOVIA initial | Développé A–E2 | Arbitrage GHL FIRST |
|---|---|---|---|---|
| Plateforme | Pipelines, tags, valeurs, calendriers, formulaires, workflows GHL par campagne | GHL backend futur, cockpit NOVIA séparé ([architecture](../docs/05_GHL/GHL_ARCHITECTURE.md)) | Moteur, CRM/agenda local, API/PostgreSQL et cockpit fictif testés ([inventaire](NOVIA-GHL-EXISTING-INVENTORY.md)) | Réutiliser GHL comme CRM, calendrier et moteur des parcours qu'il couvre ; garder cockpit et règles différenciantes. |
| Avis | Note 1–5 ; lien Google surtout après « 5 » ; avantage/tirage associé à l'avis | Pas de review gating ([règles](../docs/00_CONTEXT/NOVIA_RULES.md)) | E5 non développé ([roadmap](NOVIA-SALES-READY-ROADMAP.md)) | **Rejeter** le filtrage des avis et toute incitation à poster un avis ; demander un avis authentique sans sélectionner les clients satisfaits. [Règles Google](https://support.google.com/contributionpolicy/answer/7400114). |
| Parrainage | Tunnel et offre dérivés de l'avis déposé | W08 canonique préparatoire ([fiche](../docs/02_WORKFLOWS/W08_REFERRAL.md)) | Attribution seulement, aucun flux | Détacher parrainage de l'avis et vérifier consentement propre du filleul. |
| Relances | Exemples de séries SMS multiples selon campagne | Contrôles état actuel/STOP/humain ([règles](../docs/00_CONTEXT/NOVIA_RULES.md)) | W01–W04 avec cadence E2 locale ([rapport](NOVIA-LOT-E2-REPORT.md)) | GHL peut exécuter des étapes, mais les gardes et limites NOVIA doivent être prouvées avant publication. |
| AI et Voice | Bots et agent pour salle de sport ; exemples de FAQ et réservation | Modules optionnels ([Voice](../docs/03_MODULES/VOICE.md), [Conversation](../docs/03_MODULES/CONVERSATION_AI.md)) | Voice démo, FAQ approuvée locale ; aucun appel réel | Configurer les agents GHL avec FAQ vérifiée, refus d'inventer, escalade, coût et agenda fiable ; aucun prompt de formation copié en production. |
| Valeur | Grille vierge « données à montrer » | Trois niveaux de revenu ([attribution](../docs/01_CORE/ATTRIBUTION_REVENUE.md)) | Calcul dédoublonné local ([E2](NOVIA-LOT-E2-REPORT.md)) | Conserver l'attribution NOVIA ; ne pas assimiler une opportunité GHL à un revenu encaissé. |

## Risques relevés dans la source

La page Notion contient des **informations de connexion en clair**. Elles ne sont ni reproduites ici ni utilisées ; le titulaire doit les retirer/renouveler avant une activation. Les exemples de la formation utilisent aussi de fausses urgences/offres et des réponses à déduire « par bon sens » qui peuvent inventer des informations sur un établissement. NOVIA doit exiger des données vérifiées et des textes approuvés. [Règles NOVIA](../docs/00_CONTEXT/NOVIA_RULES.md), [CNIL](https://www.cnil.fr/fr/communication-electronique-quelles-regles), [Google](https://support.google.com/contributionpolicy/answer/7400114).

**Comparaison de sources, pas reprise de la formation.** Ni compte, ni snapshot, ni campagne de la formation ne sont déclarés actifs pour NOVIA.
