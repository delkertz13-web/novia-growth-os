/** Lecture de présentation : toutes les décisions restent dans les intentions/moteur NOVIA. */
import { usable, type BusinessProfile } from '../config/profile'
import { requirementMet, requirementsFor } from '../config/requirements'
import type { Appointment, Customer, Provenance, WorkflowRun } from '../core/types'
import type { NoviaSnapshot } from '../domain'

const originLabels: Record<Provenance, string> = {
  PRO_MANUAL: 'Saisie de la professionnelle', OWNER_MANUAL: 'Saisie du responsable',
  PLANITY_EXPORT: 'Export Planity — copie', PLANITY_NOTIFICATION: 'Notification Planity — information reçue',
  NOVIA_BOOKING: 'Réservation NOVIA', VOICE: 'Réservation téléphonique', GHL: 'Import du prestataire', IMPORT: 'Fichier importé',
}

export function appointmentEvidence(a: Appointment | undefined, simulated: boolean) {
  if (simulated) return { origin: 'Scénario fictif', detail: 'Données de démonstration ; aucune synchronisation réelle.', changedAt: undefined }
  if (!a) return { origin: 'Origine à vérifier', detail: 'Le rendez-vous source n’est pas disponible.', changedAt: undefined }
  const changedAt = a.history.filter(h => Number.isFinite(Date.parse(h.at))).at(-1)?.at
  const copy = a.provenance && ['PRO_MANUAL', 'OWNER_MANUAL', 'PLANITY_EXPORT', 'PLANITY_NOTIFICATION', 'IMPORT'].includes(a.provenance)
  return {
    origin: a.provenance ? originLabels[a.provenance] : 'Origine non renseignée',
    detail: copy ? 'Copie à vérifier dans l’agenda de référence ; disponibilité non garantie.' : 'La date d’un fait enregistré ne prouve pas une synchronisation d’agenda.',
    changedAt,
  }
}

export function freeSlotReason(source: Appointment | undefined) {
  if (source?.status === 'cancelled') return 'Une annulation enregistrée a libéré ce créneau dans les données reçues.'
  if (source?.status === 'no_show') return 'Une absence attestée est liée à ce créneau ; sa disponibilité reste à vérifier.'
  return 'Un créneau à examiner a été enregistré ; son rendez-vous d’origine est à vérifier.'
}

export function agendaEvidence(profile: BusinessProfile, simulated: boolean) {
  const known = usable(profile.schedule.authority.status, simulated)
  return {
    known,
    name: known ? ({ planity: 'Planity', external: 'Autre agenda externe', paper: 'Agenda manuel', novia: 'NOVIA' })[profile.schedule.authority.value] : 'À confirmer',
    observed: known && profile.schedule.authority.value !== 'novia',
    freshness: simulated ? 'Scénario fixe et fictif' : known && profile.schedule.authority.value === 'novia' ? 'Données NOVIA ; vérifier les dernières déclarations' : 'Fraîcheur de l’agenda externe non renseignée',
    reminders: usable(profile.schedule.externalReminders.status, simulated)
      ? profile.schedule.externalReminders.value ? 'Agenda existant : déjà pris en charge' : 'NOVIA : à vérifier dans les réglages'
      : 'Responsable à vérifier',
  }
}

export function dataChecks(profile: BusinessProfile, state: NoviaSnapshot, simulated: boolean) {
  const checks: string[] = []
  if (!usable(profile.schedule.authority.status, simulated)) checks.push('Confirmer quel agenda fait foi.')
  if (!usable(profile.services.status, simulated)) checks.push('Vérifier les prestations et leurs montants.')
  if (!usable(profile.schedule.externalReminders.status, simulated)) checks.push('Vérifier qui envoie déjà les rappels pour éviter les doublons.')
  if (!simulated && state.appointments.some(a => !a.provenance)) checks.push('Certains rendez-vous ont une origine non renseignée.')
  return checks
}

export function recoveryPresentation(run: WorkflowRun, customer: Customer | undefined, profile: BusinessProfile, simulated: boolean) {
  const missing = requirementsFor(profile, run.workflow === 'W03' ? 'W03' : 'W04').filter(r => !requirementMet(r, simulated))
  const blocked = !!customer?.optOut || !customer?.consent.marketing || !customer?.consent.transactional || missing.length > 0
  const status = customer?.optOut ? 'Bloqué : opposition STOP' : !customer?.consent.marketing || !customer?.consent.transactional
    ? 'Bloqué : consentement insuffisant' : missing.length ? 'Bloqué : informations à vérifier'
      : run.state === 'paused' || customer.humanTakeover ? 'En pause : vous avez la main' : simulated ? 'Suivi simulé en cours' : 'Suivi observé, aucun envoi'
  return {
    status, blocked,
    reason: run.workflow === 'W03' ? 'Une annulation a été enregistrée.' : 'Une absence a été attestée par la professionnelle.',
    agreement: blocked ? 'Aucune relance commerciale autorisée dans cet état.' : 'Vos règles doivent être approuvées ; vous pouvez reprendre la main à tout moment.',
  }
}
