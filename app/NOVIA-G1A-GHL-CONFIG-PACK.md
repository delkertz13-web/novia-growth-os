# NOVIA — G1A — Pack de configuration du sous-compte modèle

**Version de schéma proposée : `g1a.1` ; état : prêt à saisir, non installé.** Ce document complète le [blueprint G0](NOVIA-GHL-WORKFLOW-BLUEPRINT.md) sans revendiquer un compte GHL, une permission API ni un envoi. Toute valeur de salon, cliente, prix, numéro, URL ou horaire ci-dessous est **fictive et réservée au test**. Avant emploi réel, chaque donnée doit être fournie et vérifiée par l'établissement. Les ID W01–W12 suivent les [fiches canoniques](../docs/02_WORKFLOWS/), pas l'ancienne numérotation commerciale.

## 1. Sous-compte modèle et responsabilités

Créer, **seulement après autorisation G1B**, une location `NOVIA MODELE — SYNTHETIQUE`, fuseau `Europe/Paris`, sans vraie cliente, connexion Google/Planity, numéro, domaine, paiement ni campagne publiée. Une location distincte représente chaque établissement ; conserver `novia.business_id ↔ ghl.locationId` côté serveur, jamais dans une simple préférence du navigateur. Rôles proposés : propriétaire (configuration et approbation), professionnelle (agenda/conversations/tâches), lecture seule (indicateurs) et compte d'intégration serveur limité aux scopes nécessaires. Vérifier les permissions effectives dans le plan avant de les accorder. [Rôles GHL](https://help.gohighlevel.com/support/solutions/articles/155000002544).

La responsabilité par **capacité** est `NOVIA`, `GHL/externe`, `professionnelle`, `désactivée` ou `inconnue`. `Inconnue` bloque toute séquence. W01–W04 GHL demeurent brouillons jusqu'aux tests. Le moteur E2 local est désactivé pour l'établissement en mode GHL FIRST ; il reste testable dans la démo isolée. Aucun réglage D simplement enregistré ne publie un workflow.

## 2. Agenda, services et pipeline

| Actif | Configuration modèle fictive | Preuve avant activation |
|---|---|---|
| Calendrier `NOVIA_TEST_PRESTATIONS` | Rendez-vous individuel, fuseau Europe/Paris, une ressource fictive `Professionnelle Test`, créneaux fictifs mar–sam 09:00–18:00 avec pause 12:00–13:00, délai et tampon à valider | Réservation, report et annulation visibles avec ID GHL, fuseau et ressource ; conflit simultané testé. Horaires réels **inconnus**. |
| Service `TEST_SOIN_60` | Durée fictive 60 min, montant fictif 80 € affiché seulement en environnement de test | Service, prix, capacité, temps de préparation et politique d'annulation approuvés par le salon ; ne pas transporter un prix fictif. |
| Agenda externe/Planity | `authoritativeCalendar=external`, état `à vérifier`, aucune réservation automatique à partir d'un export ou e-mail | Source, date de lecture, référence, contrôle humain ; [étude Planity](https://github.com/delkertz13-web/novia-growth-os/blob/research/planity-feasibility/app/NOVIA-PLANITY-FEASIBILITY-STUDY.md). |
| Pipeline unique `NOVIA Parcours` | `Nouveau` → `À qualifier` → `RDV réservé` → `Prestation attestée` → `Clos` ; annulation/absence traitées comme statuts d'événement avec tâche, sans dupliquer l'opportunité | Tester transition et unicité par contact/parcours ; une étape n'est pas une preuve de revenu. |

Une réservation GHL ne prouve ni présence ni paiement. La professionnelle atteste l'absence ou la prestation ; jamais l'heure seule. Pour les résultats, [l'attribution NOVIA](../docs/01_CORE/ATTRIBUTION_REVENUE.md) distingue potentiel, réservé et confirmé avec période, preuve et dédoublonnage.

## 3. Dictionnaire versionné `g1a.1`

Les clés ci-dessous sont **proposées** ; le type exact et le support sur contact, rendez-vous ou opportunité seront vérifiés dans GHL. Une clé incompatible reste dans NOVIA avec référence GHL, sans substitut silencieux. Ne stocker ni secret ni texte libre sensible dans un tag. Les valeurs de preuve référencent un journal protégé, sans copier une preuve personnelle dans un champ public.

| Clé proposée | Objet / type logique | Valeurs admises et autorité |
|---|---|---|
| `novia_business_id` | location, texte | ID NOVIA unique ; passerelle serveur maîtresse |
| `novia_contact_id` | contact, texte | Correspondance immuable NOVIA↔GHL ; table serveur maîtresse |
| `novia_source_type` / `novia_source_ref` | contact, enum/texte | formulaire, saisie, import vérifié, autre ; provenance et référence |
| `novia_source_verified_at` | contact, date-heure | vide si inconnue ; ne prouve aucun consentement |
| `novia_marketing_sms_state` | contact, enum | UNKNOWN, GRANTED, WITHDRAWN ; preuve distincte requise |
| `novia_marketing_email_state` | contact, enum | UNKNOWN, GRANTED, WITHDRAWN ; indépendante du SMS |
| `novia_consent_proof_ref` | contact, référence | journal NOVIA protégé ; aucune inférence par import |
| `novia_stop_state` / `novia_stop_at` | contact, booléen/date-heure | opposition attestée, prioritaire ; synchronisation à tester |
| `novia_human_takeover` / `novia_human_owner` | contact, booléen/ID | suspend les suites automatiques ; reprise explicite requise |
| `novia_responsibility_w01_w04` | location, enum par capacité | NOVIA, GHL, pro, off, unknown ; par défaut `unknown` |
| `novia_appointment_source_ref` / `novia_appointment_verified_at` | RDV ou table NOVIA | ID source et fraîcheur ; Planity export ≠ temps réel |
| `novia_appointment_attestation` | RDV ou table NOVIA | UNKNOWN, PRESENT, ABSENT, CANCELLED ; auteur/date/preuve |
| `novia_outreach_last_at` / `novia_outreach_purpose` | contact ou journal NOVIA | plafond par contact, canal et finalité ; journal serveur maître |
| `novia_satisfaction_appointment_ref` | réponse/table NOVIA | prestation attestée à laquelle se rapporte la note |
| `novia_satisfaction_score_1_10` / `novia_satisfaction_answered_at` | réponse/table NOVIA | entier 1–10 et date de réponse ; absence = inconnu, jamais 0 |
| `novia_satisfaction_followup_state` | réponse/table NOVIA | NONE, THANKED, HUMAN_ALERTED, RESOLVED ; une seule suite |
| `novia_google_review_status` | contact, enum | UNKNOWN, NONE_VERIFIED, DEPOSITED_VERIFIED ; jamais déduit du clic |
| `novia_google_review_last_invite_at` | contact, date-heure | date d'invitation, différente de dépôt |
| `novia_google_review_deposited_at` | contact, date-heure | uniquement si dépôt rapproché et vérifié |
| `novia_google_review_source` / `novia_google_review_proof_ref` | contact/journal NOVIA | source et preuve de vérification ; vide si historique inconnu |
| `novia_referral_id` / `novia_referrer_id` / `novia_referral_proof_ref` | relation NOVIA | attribution unique, consentement du filleul indépendant |

**Tags proposés :** `novia:needs-human`, `novia:stop-observed`, `novia:source-unverified`, `novia:satisfaction-low`, `novia:review-history-unknown`. Ce sont des repères visuels réconciliables, jamais l'autorité d'un STOP, consentement, dépôt d'avis ou RDV. **Custom values proposées :** `novia.business.display_name`, `novia.business.timezone`, `novia.booking_url`, `novia.google_review_url`, `novia.reply_contact`, `novia.template_version`. Elles restent vides tant que le propriétaire ne les valide pas. [Champs API](https://marketplace.gohighlevel.com/docs/ghl/locations/create-custom-field/), [custom values API](https://marketplace.gohighlevel.com/docs/ghl/locations/custom-value/index.html).

## 4. Collecte, dédoublonnage et textes

Formulaire minimal : prénom, canal de retour choisi, demande, source/date, consentement marketing **distinct et facultatif** avec preuve ; aucun opt-in implicite. Dédoublonnage GHL par e-mail/téléphone selon réglage de la location, puis rapprochement NOVIA par ID GHL et référence de source ; collision ou identité ambiguë = revue humaine. Le [comportement Upsert](https://marketplace.gohighlevel.com/docs/ghl/contacts/contacts/) suit le réglage de doublons et doit être qualifié. Sources possibles : site NOVIA, formulaire GHL, saisie professionnelle, import CSV prévisualisé ; aucun import réel G1A.

Textes **brouillons non approuvés, donc non publiables** :

| ID / finalité | Texte de test avec variables à vérifier | Conditions |
|---|---|---|
| `TPL-W01-01` marketing | « Bonjour {{prenom}}, nous avons reçu votre demande pour {{service}}. Souhaitez-vous choisir un rendez-vous ? {{lien_reservation}} » | Opt-in SMS attesté, service/lien vérifiés, cadence, STOP, horaire. |
| `TPL-W02-01` transactionnel | « Votre rendez-vous du {{date_locale}} pour {{service}} est enregistré. Pour modifier ou annuler : {{lien_rdv}}. » | RDV courant et responsable de l'envoi vérifiés. |
| `TPL-W03-01` finalité à valider | « Votre rendez-vous a été annulé. Si vous souhaitez un autre créneau, contactez {{salon}}. » | Annulation attestée, aucune nouvelle réservation, validation humaine/consentement selon classification. |
| `TPL-W04-01` finalité à valider | « Nous n'avons pas pu confirmer votre présence au rendez-vous. Si vous souhaitez reprendre contact, écrivez à {{salon}}. » | Absence attestée, formulation approuvée, pas de culpabilisation. |
| `TPL-W05-01` enquête | « Merci pour votre visite. Quelle note de 1 à 10 donneriez-vous à votre prestation ? {{lien_enquete}} » | Prestation attestée, canal/finalité et lien approuvés ; réponse libre SMS à qualifier. |
| `TPL-W05-LOW` réponse humaine | « Merci pour votre retour. Une personne de l'équipe va prendre connaissance de votre message. » | Pas de promesse de résolution inventée ; alerte interne. |
| `TPL-W09-NEUTRAL` avis | « Si vous le souhaitez, vous pouvez partager votre expérience authentique ici : {{lien_avis}}. » | Éligibilité indépendante de la note ; lien Google vérifié ; pas de contrepartie. |

Brouillons **e-mail**, également non approuvés : `MAIL-W01-01` (objet « Votre demande chez {{salon}} », corps « Bonjour {{prenom}}, nous avons reçu votre demande. Vous pouvez nous répondre ou consulter {{lien_reservation}}. ») ; `MAIL-W02-01` (objet « Votre rendez-vous du {{date_locale}} », corps « Bonjour {{prenom}}, votre rendez-vous pour {{service}} est enregistré. Pour le modifier : {{lien_rdv}}. ») ; `MAIL-W05-01` (objet « Votre retour après votre visite », corps « Bonjour {{prenom}}, si vous le souhaitez, vous pouvez noter votre prestation de 1 à 10 ici : {{lien_enquete}}. »). L'objet, l'adresse d'expédition, le domaine, la finalité, le consentement, les variables et la délivrabilité doivent être approuvés par établissement. Aucune adresse d'expédition n'est renseignée en G1A.

FAQ brouillon : horaires, adresse, prestations, prix, annulation/report, accessibilité et contact humain. Chaque entrée porte `question`, `réponse vérifiée`, `source`, `date de vérification`, `approbateur`, `version`, `expiration`. **Aucune réponse de salon fictif ne doit devenir une réponse cliente.** Si une donnée manque, demander à l'équipe ; AI/Voice demeurent désactivées. [CNIL](https://www.cnil.fr/fr/communication-electronique-quelles-regles).

## 5. Cockpit NOVIA ↔ GHL

| Vue NOVIA | Donnée GHL candidate | Réserve |
|---|---|---|
| Demandes | Contact, source, opportunité, conversation | Conversion et provenance validées côté NOVIA ; identité incertaine visible. |
| Agenda | Calendrier/événement GHL | GHL maître seulement si choisi et qualifié ; afficher ID, source et fraîcheur. |
| À traiter | Réponses, tâches et événements RDV | STOP/humain prioritaires ; pas d'absence inférée. |
| Recovery/SmartFill | RDV annulé/absence attestée, opportunité | NOVIA garde décision/provenance ; un seul système déclenche messages. |
| Satisfaction/réputation | Réponse d'enquête et avis connectés | Note 1–10 reliée à prestation ; avis Google 1–5 distinct ; rapprochement contact non présumé. |
| Résultats | Opportunité, RDV, preuve paiement | Niveaux potentiel/réservé/confirmé par période ; pas de double compte. |

La [passerelle](NOVIA-G1A-GATEWAY-CONTRACTS.md) est le seul accès prévu ; aucune clé dans React. Les [recettes](NOVIA-G1A-WORKFLOW-RECIPES.md) détaillent déclencheurs et sorties. Rien dans ce pack n'est déjà configuré dans GHL.
