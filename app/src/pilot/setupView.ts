/** Synthèse D : lecture de la readiness existante, jamais un second moteur d'activation. */
import type { BusinessProfile } from '../config/profile'
import { DOMAINS, emptySetup, SETUP_FIELDS, type SetupSection } from '../config/setup'
import type { NoviaSettings } from '../core/types'
import type { Facts } from './onboarding'
import { assessReadiness } from './readiness'

export const STEP_LABELS = ['Votre parcours', 'Votre établissement', 'Vos prestations', 'Horaires et réservation', 'Agenda de référence', 'Qui communique ?', 'Vos communications', 'Vos domaines NOVIA', 'Réputation et témoignages', 'Parrainage', 'Campagnes et jeux-concours', 'Messages et réponses', 'Clientes et consentements', 'Vérification finale']
const capabilityLabels: Record<string, string> = { W01: 'Suivi prospect', observed_agenda: 'Agenda observé', booking_online: 'Réservation NOVIA', 'W02.confirmation': 'Confirmation de réservation', 'W02.reminder': 'Rappel de rendez-vous', 'W02.reschedule': 'Confirmation de modification', W03: 'Relance après annulation', W04: 'Relance après absence', smartfill: 'Présélection de clientes pour un créneau', faq: 'Réponses approuvées aux questions', voice: 'Téléphone' }
const requiredProfile = (p: BusinessProfile) => [
  ['Nom commercial', p.identity.name.status], ['Fuseau horaire', p.identity.timezone.status],
  ['Prestations', p.services.status], ['Horaires', p.identity.openingHours.status], ['Agenda faisant foi', p.schedule.authority.status],
] as const

export function setupSummary(profile: BusinessProfile, engineProfile: BusinessProfile, facts: Facts, settings: NoviaSettings) {
  const setup = profile.setup ?? emptySetup()
  const missing = requiredProfile(profile).filter(([, status]) => status !== 'verified').map(([label, status]) => `${label} : ${status === 'estimated' ? 'estimé, à confirmer' : 'à vérifier'}`)
  if (profile.identity.phone.status !== 'verified' && profile.identity.email.status !== 'verified') missing.push('Au moins un contact professionnel vérifié (téléphone ou e-mail).')
  if (profile.identity.address.status !== 'verified' && setup.sections.business.area.status !== 'verified') missing.push('Adresse ou zone d’intervention à vérifier.')
  for (const section of ['business', 'responsibilities'] as SetupSection[]) for (const spec of SETUP_FIELDS[section].filter(f => f.required)) if (setup.sections[section][spec.key].status !== 'verified') missing.push(`${spec.label} : à vérifier.`)
  const capabilities = assessReadiness(engineProfile, facts, settings).map(c => ({ ...c, title: capabilityLabels[c.id] || c.title }))
  const configured = (section: SetupSection) => Object.values(setup.sections[section]).filter(f => f.status !== 'unknown').length
  const domains = DOMAINS.map(([id, label]) => {
    const preference = setup.sections.domains[id]
    const partial = ['acquire', 'recovery', 'smartfill', 'retention'].includes(id)
    const ids = id === 'acquire' ? ['booking_online', 'faq', 'W01'] : id === 'recovery' ? ['W03', 'W04', 'W02.reminder'] : id === 'smartfill' ? ['smartfill'] : []
    const relevant = capabilities.filter(c => ids.includes(c.id))
    const prepared = id === 'reputation' || id === 'referral' ? configured(id) : id === 'campaigns' ? configured('campaigns') : id === 'retention' ? profile.services.items.filter(s => s.returnRecommendedAfterDays !== null).length : relevant.filter(c => c.level === 'READY_FOR_SHADOW').length
    return { id, label, wished: preference.value === 'yes' ? 'Souhaité' : preference.value === 'no' ? 'Non souhaité' : 'À préciser', proof: preference.status, configured: prepared > 0 ? 'Informations ou prérequis enregistrés' : 'À compléter', available: id === 'acquire' ? 'Parcours prospect local : saisie, qualification et réservation liée' : partial ? 'Partiel : socle local existant' : id === 'voice' ? 'Démonstration scriptée uniquement' : 'Non développé', simulation: relevant.length > 0 && relevant.every(c => c.level === 'READY_FOR_SHADOW') ? 'Préconditions réunies pour observation ; aucun envoi' : 'Pas de parcours complet prêt', integration: 'Aucune intégration réelle qualifiée', missing: id === 'smartfill' ? 'Orchestration autonome : Lot E2' : id === 'retention' ? 'Séquences complètes : Lots E3/E4' : id === 'acquire' ? 'Collecte et transports réels non connectés' : id === 'reputation' ? 'Programme complet : Lot E5' : id === 'referral' ? 'Programme complet : Lot E6' : id === 'campaigns' ? 'Programme complet : Lot E7' : id === 'voice' ? 'Téléphonie réelle non connectée' : 'Transports réels non connectés' }
  })
  return { missing, capabilities, domains, recorded: setup.version > 0, ceiling: 'READY_FOR_SHADOW' as const }
}
