/** E1 : contrats et lectures pures. Toute écriture passe par le moteur NOVIA. */
import type { BusinessProfile } from '../config/profile'
import { requirementMet, requirementsFor } from '../config/requirements'
import { availableSlots, isSlotFree } from './availability'
import { computeRevenue } from './revenue'
import { triage } from './triage'
import { addDays, formatIn, weekday } from './time'
import type { Appointment, LeadSource, Provenance } from './types'
type AcquisitionView = { prospects?: Prospect[]; appointments: Appointment[] }

export type ProspectStage = 'received' | 'clarify' | 'qualified' | 'proposed' | 'waiting' | 'converted' | 'closed'
export type ProspectClosure = 'refused' | 'abandoned' | 'duplicate' | 'booked_elsewhere'
export const prospectStageLabels: Record<ProspectStage, string> = { received: 'Demande reçue', clarify: 'À clarifier', qualified: 'Qualifiée', proposed: 'Proposition à valider', waiting: 'En attente', converted: 'Convertie', closed: 'Clôturée' }
export interface ProspectCapture {
  requestKey: string
  contact: { firstName: string; lastName: string; phone: string; email: string }
  leadSource: LeadSource
  channel: 'phone' | 'message' | 'other'
  sourceRef: string
  serviceId: string
  question: string
  constraints: string
  missing: string[]
  reason: string
}
export interface Prospect {
  schemaVersion: 1
  id: string
  businessId: string
  customerId: string
  version: number
  stage: ProspectStage
  createdAt: string
  source: LeadSource
  channel: ProspectCapture['channel']
  sourceRef: string
  provenance?: Provenance
  captures: { key: string; fingerprint: string }[]
  serviceId: string
  question: string
  constraints: string
  missing: string[]
  history: { at: string; actor: string; source: string; provenance?: Provenance; action: string; from: ProspectStage; to: ProspectStage; reason: string }[]
  proposal?: { start: string; authority: string; serviceId: string; price: number; durationMin: number; reference: string; checkedAt: string }
  appointmentId?: string
  externalBookingRef?: string
  closure?: ProspectClosure
  duplicateOf?: string
  followUp?: { generation: number; runId: string; dueAt: string; status: 'planned' | 'paused' | 'stopped' | 'done'; reason: string }
  anonymizedAt?: string
}
export const prospectsOf = (s: { prospects?: Prospect[] }) => s.prospects ?? []
export const terminalProspect = (p: Prospect) => p.stage === 'converted' || p.stage === 'closed'

export function prospectQualification(p: Pick<Prospect, 'serviceId' | 'question' | 'missing'>, profile: BusinessProfile, simulated = false) {
  const service = profile.services.items.find(s => s.id === p.serviceId && s.active)
  const missing = [...p.missing]
  const verified = (status: string) => status === 'verified' || simulated && status === 'demo'
  if (!service) missing.push('Prestation souhaitée à préciser.')
  if (!verified(profile.services.status)) missing.push('Prestations, prix et durées à vérifier.')
  if (!verified(profile.identity.openingHours.status)) missing.push('Horaires à vérifier.')
  if (!verified(profile.identity.timezone.status)) missing.push('Fuseau horaire à vérifier.')
  const answer = p.question.trim() ? triage(p.question, profile) : undefined
  if (answer && (answer.kind !== 'faq' || !verified(profile.approvedAnswers.status))) missing.push(answer.kind === 'sensitive' ? answer.reason : 'Question à clarifier : aucune réponse approuvée exploitable.')
  return { missing: [...new Set(missing)], service, answer: missing.length === 0 && answer?.kind === 'faq' && verified(profile.approvedAnswers.status) ? answer.answer.answer : undefined }
}

/** Contrats existants + paramètres de réservation effectivement déclarés, sans agenda externe. */
export function prospectSlots(s: AcquisitionView, profile: BusinessProfile, serviceId: string, day: Date, now: Date, simulated = false): Date[] {
  if (!requirementsFor(profile, 'booking_online').every(r => requirementMet(r, simulated))) return []
  const service = profile.services.items.find(x => x.id === serviceId && x.active && x.bookableOnline !== false)
  if (!service) return []
  const tz = profile.identity.timezone.value, policy = profile.booking.value
  const buffer = service.bufferMin ?? policy.bufferMin
  return availableSlots(day, service.durationMin, profile.identity.openingHours.value, s.appointments, now, tz, policy.slotStepMin).filter(t => {
    if (t.getTime() < now.getTime() + policy.minNoticeHours * 3600000 || t > addDays(now, policy.maxAdvanceDays, tz)) return false
    const min = (v: string) => Number(v.slice(0, 2)) * 60 + Number(v.slice(3))
    const start = min(formatIn(t, tz, { hour: '2-digit', minute: '2-digit', hour12: false })), end = start + service.durationMin + buffer
    const hours = profile.identity.openingHours.value[weekday(t, tz)]
    if (!hours || end > min(hours.close)) return false
    if (profile.breaks.value.some(b => b.weekday === weekday(t, tz) && start < min(b.end) && end > min(b.start))) return false
    return isSlotFree(t, service.durationMin + buffer, s.appointments.map(a => ({ ...a, durationMin: a.durationMin + buffer })))
  })
}

/** Cohorte reçue [from,to[, résultats observés à maintenant ; aucune causalité NOVIA. */
export function prospectMetrics(s: AcquisitionView, from: Date, to: Date) {
  const cohort = prospectsOf(s).filter(p => new Date(p.createdAt) >= from && new Date(p.createdAt) < to)
  const unique = cohort.filter(p => p.closure !== 'duplicate')
  const ids = new Set(unique.flatMap(p => p.appointmentId ? [p.appointmentId] : []))
  const appointments = s.appointments.filter(a => ids.has(a.id))
  return { received: unique.length, duplicates: cohort.length - unique.length, qualified: unique.filter(p => p.history.some(h => h.to === 'qualified')).length, proposed: unique.filter(p => p.history.some(h => h.to === 'proposed')).length, converted: appointments.length, performed: appointments.filter(a => a.status === 'showed').length, confirmedRevenue: computeRevenue(appointments, []).totals.confirmed, bookedElsewhere: unique.filter(p => p.closure === 'booked_elsewhere').length, unknown: unique.filter(p => p.missing.length || !p.serviceId).length, sources: [...new Set(unique.map(p => p.source))].map(source => ({ source, n: unique.filter(p => p.source === source).length })) }
}
