# NOVIA — Présenter NOVIA, parcours commercial dédié

Lot B.1 — 20 décembre 2026. **Point d'entrée : « Présenter NOVIA » dans le bandeau DÉMO, ou directement `/presenter` dans le build démo.**

Le parcours commercial comporte sept étapes. Son rythme prévu est de 10 à 15 minutes ; aucune durée avec une prospecte réelle n'a été mesurée. Le cockpit quotidien et le guide historique de 18 étapes sont conservés.

## Préparation et navigation

L'entrée crée une session fictive isolée, sans persistance, au 19 novembre 2026 à 15h10. Elle utilise le même moteur et les mêmes règles que la démo historique. Les essais déjà faits dans la démo historique ne sont pas effacés.

« Étape précédente » et « Étape suivante » déplacent la présentation sans rejouer les actions. Une action achevée est désactivée. « Quitter la présentation » revient au cockpit historique. « Recommencer le parcours » demande confirmation puis reconstruit uniquement la session commerciale, ses événements, consentements et identifiants. Annuler ou Échap ferme cette confirmation en conservant la scène.

## Les sept étapes

| Étape | Rythme indicatif | Actions et résultat réellement montrés |
|---|---|---|
| Votre croissance | 1 min | Vision de croissance, salon fictif NOVIA Nails et Léa ; agenda unique, Planity non connecté. |
| Une annulation, avant / après | 2–3 min | Avant : Manon a annulé, 45 € potentiels et créneau libre. Jouer la proposition, reprendre la main, rendre la main puis simuler sa réservation. Les décisions et le nouveau RDV proviennent du moteur. La nouvelle réservation de Manon ne signifie pas que vendredi 15h30 a été rempli. |
| Absence et créneau libéré | 2 min | **SmartFill d'abord** : simuler la réservation d'Emma sur le créneau libre. Les oppositions, l'absence de consentement et la main humaine excluent Louise, Anaïs et Mila. Jouer ensuite l'absence de Julie et sa récupération : le moteur évite le créneau déjà pris. |
| Une cliente dit STOP | 2–3 min | Recevoir le message STOP synthétique d'Océane ; voir l'opposition du registre. Vérifier deux tentatives de relance et la restitution de la main humaine : aucun nouveau message automatique. Jouer une question de service, puis une réservation explicitement demandée par Océane. La confirmation transactionnelle est fictive, l'opposition reste active. Ouvrir conversation, consentement et audit. |
| Comprendre les montants | 1 min | Potentiel / réservé / confirmé, calculés sur tout le jeu fictif ; ne pas additionner ces niveaux. Le confirmé initial de tout l'historique est 885 €, distinct du sous-total mensuel historique de 635 €. Les nouvelles réservations ne le font pas augmenter sans prestation attestée et preuve de paiement. |
| Le téléphone, en option | 1 min | Un clic crée un appel scripté et un seul RDV pour Margaux. Le bouton ne rejoue pas l'appel après retour d'étape. Aucun appel ni SMS réel. |
| La vision complète | 1–2 min | Huit domaines nommés, état réel lisible : Acquire, Recovery, SmartFill, Retention, Reputation, Referral, Campaigns, Voice. Reputation, Referral et Campaigns restent futurs et ne sont pas joués. |

## Explication de STOP à conserver

STOP enregistre une **opposition marketing**, pas une suppression inventée de l'historique. Dans le moteur actuel, l'accord marketing historique peut rester dans la projection ; `optOut` interdit les sollicitations. Le consentement transactionnel de service est conservé s'il était accordé.

Répondre à une question demandée ou confirmer une réservation volontaire ne vaut pas réinscription marketing. La scène utilise `InboundMessageReceived`, le registre existant, les vérifications de séquence et la confirmation de réservation existante. Aucune valeur de consentement n'est patchée par l'interface.

## Lecture honnête

Tout est fictif et simulé. Le résultat s'appuie sur le moteur ; la réponse d'une cliente, l'appel et l'acceptation SmartFill sont scriptés. La démo ne prouve pas une intégration réelle, une rentabilité, une causalité commerciale ou SEO, ni une disponibilité Planity en temps réel. Aucun tarif définitif n'est codé.

Les trois cas Reputation avec ou sans fiche Google, le parrainage et les campagnes restent dans la roadmap E1–E7. Un avis d'amie ou de professionnelle n'est pas requis pour poursuivre le développement après validation du propriétaire.
