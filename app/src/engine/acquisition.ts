/** E1 : extension de l'aiguillage et des transactions du moteur existant, aucun moteur parallèle. */
import { requirementMet, requirementsFor } from '../config/requirements'
import { normalize } from '../core/triage'
import { normalizePhone } from '../core/availability'
import { prospectQualification, prospectSlots, prospectsOf, terminalProspect, type Prospect } from '../core/prospects'
import { evaluateW01FollowUp, isWithinSendWindow, nextSendWindowStart } from '../core/workflows'
import type { InputOf, NoviaInput } from './events'
import type { NoviaState } from './model'
import type { BusinessProfile } from '../config/profile'
import { createBooking, EngineError, type Tx } from './orchestration'
import { marketingBlock } from './cadence'

const requireThat = (ok: unknown, why: string) => { if (!ok) throw new EngineError(why) }
function save(tx: Tx, p: Prospect, action: string, reason: string, patch: Partial<Prospect> = {}): Prospect {
  requireThat(typeof reason === 'string' && reason.trim(), 'Une justification est requise.')
  const next = { ...p, ...patch, version: p.version + 1, history: [...p.history, { at: tx.at, actor: tx.input.actorRef ?? tx.input.source, source: tx.input.source, ...(tx.input.provenance ? { provenance: tx.input.provenance } : {}), action, from: p.stage, to: patch.stage ?? p.stage, reason: reason.trim() }] }
  tx.update(s => ({ ...s, prospects: [...prospectsOf(s).filter(x => x.id !== p.id), next] }))
  tx.journal('decision', `Demande ${p.id} : ${action}.`, { customerId: p.customerId })
  return next
}
const fingerprint = (e: InputOf<'ProspectCaptured'>) => JSON.stringify([normalize(e.contact.firstName).trim(), normalize(e.contact.lastName).trim(), normalizePhone(e.contact.phone), e.contact.email.trim().toLowerCase(), e.leadSource, e.channel, e.sourceRef.trim(), e.serviceId, e.question.trim(), e.constraints.trim(), [...e.missing].sort()])

export function captureProspect(tx: Tx, e: InputOf<'ProspectCaptured'>) {
  requireThat(e.requestKey && e.sourceRef.trim() && e.reason.trim(), 'Clé, provenance et justification requises.')
  requireThat(e.contact.phone.trim() || e.contact.email.trim(), 'Téléphone ou e-mail requis.')
  const fp = fingerprint(e), byKey = prospectsOf(tx.state).find(p => p.captures.some(c => c.key === e.requestKey))
  if (byKey) { requireThat(byKey.captures.find(c => c.key === e.requestKey)?.fingerprint === fp, 'Cette clé désigne une autre demande ou une demande anonymisée.'); return byKey }
  const exact = prospectsOf(tx.state).find(p => p.captures.some(c => c.fingerprint === fp))
  if (exact) return save(tx, exact, 'Réémission reconnue, aucune nouvelle demande', e.reason, { captures: [...exact.captures, { key: e.requestKey, fingerprint: fp }] })
  const phone = normalizePhone(e.contact.phone), email = e.contact.email.trim().toLowerCase()
  const matches = tx.state.customers.filter(c => phone && normalizePhone(c.phone) === phone || email && c.email.trim().toLowerCase() === email)
  requireThat(matches.length <= 1, 'Les coordonnées renvoient à plusieurs fiches : contrôle humain nécessaire.')
  let c = matches[0]
  if (c) {
    requireThat(!c.anonymizedAt, 'Cette fiche est anonymisée.')
    requireThat(!(['firstName','lastName'] as const).some(k => c[k].trim() && e.contact[k].trim() && normalize(c[k]).trim() !== normalize(e.contact[k]).trim()), 'Identité discordante pour ces coordonnées : contrôle humain nécessaire.')
    requireThat(!(phone && c.phone && normalizePhone(c.phone) !== phone) && !(email && c.email && c.email.trim().toLowerCase() !== email), 'Coordonnées contradictoires : vérifiez la fiche avant de saisir la demande.')
  } else {
    c = { ...e.contact, id: tx.id('c'), businessId: tx.state.businessId, source: e.leadSource, createdAt: tx.at, lifecycle: 'prospect', consent: { transactional: false, marketing: false }, optOut: false, consents: [], humanTakeover: false, lastActivityAt: tx.at, ...(e.provenance ? { provenance: e.provenance } : {}) }
    tx.update(s => ({ ...s, customers: [...s.customers, c] }))
  }
  const p: Prospect = { schemaVersion: 1, id: tx.id('p'), businessId: tx.state.businessId, customerId: c.id, version: 0, stage: 'received', createdAt: tx.at, source: e.leadSource, channel: e.channel, sourceRef: e.sourceRef.trim(), serviceId: e.serviceId, question: e.question.trim(), constraints: e.constraints.trim(), missing: e.missing, captures: [{ key: e.requestKey, fingerprint: fp }], history: [], ...(e.provenance ? { provenance: e.provenance } : {}) }
  return save(tx, p, 'Demande reçue', e.reason)
}

function stopRun(tx: Tx, p: Prospect, why: string, paused = false) {
  if (!p.followUp) return
  tx.update(s => ({ ...s, runs: s.runs.map(r => r.id === p.followUp?.runId && r.messagesSent === 0 ? { ...r, state: paused ? 'paused' : 'stopped', ...(paused ? {} : { endedAt: tx.at }), actions: [...r.actions, { at: tx.at, kind: paused ? 'blocked' : 'stop', label: why }] } : r) }))
}
export function interruptProspectFollowUps(tx: Tx, customerId: string, why: string, paused = false) {
  for (const p of prospectsOf(tx.state).filter(x => x.customerId === customerId && x.followUp && ['planned', 'paused'].includes(x.followUp.status))) {
    stopRun(tx, p, why, paused)
    save(tx, p, paused ? 'Suivi suspendu' : 'Suivi arrêté', why, { followUp: { ...p.followUp!, status: paused ? 'paused' : 'stopped', reason: why } })
  }
}

/** Même garde au départ, à l'échéance et avant traitement d'une relance en file. */
export function prospectFollowUpBlock(s: NoviaState, profile: BusinessProfile, p: Prospect, now: Date, simulated: boolean, sent = 0, exceptMessageId?: string): string | undefined {
  const c = s.customers.find(x => x.id === p.customerId)
  if (!c || c.anonymizedAt || p.stage !== 'waiting') return 'Demande sans destinataire éligible ou plus en attente.'
  if (!requirementsFor(profile, 'W01').every(r => requirementMet(r, simulated))) return 'Suivi prospect : responsabilité NOVIA, règles et modèle approuvé à vérifier.'
  const qualification = prospectQualification(p, profile, simulated)
  if (qualification.missing.length) return 'Informations de la demande à revérifier avant tout suivi.'
  if (p.proposal && (p.proposal.price !== qualification.service?.price || p.proposal.durationMin !== qualification.service?.durationMin || p.proposal.authority !== profile.schedule.authority.value || !requirementMet({ label: 'Agenda', status: profile.schedule.authority.status }, simulated))) return 'La proposition ou l’agenda ont changé : nouvelle validation humaine nécessaire.'
  if (p.proposal && new Date(p.proposal.start) <= now) return 'La proposition est passée : une nouvelle vérification humaine est nécessaire.'
  if (!s.settings.channels.sms || !c.phone) return 'Canal SMS non disponible pour ce contact.'
  const latestMarketing = [...c.consents].reverse().find(k => ['sms', 'all'].includes(k.channel) && k.purpose === 'marketing')
  if (!c.consent.marketing || latestMarketing?.state !== 'granted' || !latestMarketing.proofRef?.trim()) return 'Accord SMS marketing explicite avec preuve nécessaire sur le dernier accord.'
  const cadence=marketingBlock(s,profile,c.id,'W01',now,simulated,exceptMessageId,p.followUp?.runId)
  if(cadence) return cadence
  const d = evaluateW01FollowUp({ customer: c, appointments: s.appointments, runs: s.runs, now, rules: { ...profile.rules, sendWindow: s.settings.sendWindow }, timeZone: profile.identity.timezone.value, runId: p.followUp?.runId, followUpsSent: sent })
  return d.kind === 'send' ? undefined : d.reason
}

export function advanceProspectFollowUp(tx: Tx, runId: string) {
  const p = prospectsOf(tx.state).find(x => x.followUp?.runId === runId), run = tx.state.runs.find(r => r.id === runId)
  if (!p || !run || run.state !== 'active' || p.followUp?.status !== 'planned') return
  if (tx.now < new Date(p.followUp.dueAt) || !isWithinSendWindow(tx.now, tx.state.settings.sendWindow, tx.tz)) return
  const why = prospectFollowUpBlock(tx.state, tx.profile, p, tx.now, tx.simulated, run.messagesSent)
  if (why) {
    stopRun(tx, p, why, true)
    tx.decision({ workflow: 'W01', action: 'Relancer le prospect', result: 'BLOCKED', reason: why }, { customerId: p.customerId })
    return save(tx, p, 'Relance bloquée', why, { followUp: { ...p.followUp, status: 'paused', reason: why } })
  }
  const msg = tx.message({ key: `W01:${p.id}:1`, template: 'W01.followup', vars: { business: tx.profile.identity.name.value, firstName: tx.customer(p.customerId)!.firstName }, customer: tx.customer(p.customerId)!, purpose: 'W01 · suivi prospect promotionnel' })
  if (!msg) return
  tx.update(s => ({ ...s, runs: s.runs.map(r => r.id === runId ? { ...r, messagesSent: 1, state: 'completed', step: 'done', endedAt: tx.at, actions: [...r.actions, { at: tx.at, kind: 'message_simulated', label: 'Relance décidée localement ; aucun transport réel.' }] } : r) }))
  return save(tx, p, 'Relance simulée', 'Une seule relance locale, aucun envoi réel.', { followUp: { ...p.followUp, status: 'done', reason: 'Relance décidée localement.' } })
}

export function actOnProspect(tx: Tx, e: Extract<NoviaInput, { prospectId: string }>) {
  const p = prospectsOf(tx.state).find(x => x.id === e.prospectId)
  requireThat(p && !p.anonymizedAt, 'Demande introuvable ou anonymisée.')
  const lead = p!
  if (e.type === 'ProspectConverted' && lead.stage === 'converted') { requireThat(!e.appointmentId || e.appointmentId === lead.appointmentId, 'Conversion déjà rattachée.'); return lead }
  requireThat(lead.version === e.expectedVersion, 'Cette demande a changé sur un autre écran. Rechargez avant de continuer.')
  requireThat(!terminalProspect(lead), 'Cette demande est clôturée.')
  const qualification = () => { const q = prospectQualification(lead, tx.profile, tx.simulated); requireThat(!q.missing.length, 'Qualification incomplète : complétez ou faites vérifier les informations listées.'); return q.service! }
  switch (e.type) {
    case 'ProspectClarified':
      stopRun(tx, lead, 'Informations modifiées : nouvelle validation nécessaire.')
      return save(tx, lead, 'Clarification', e.reason, { stage: 'clarify', serviceId: e.serviceId, question: e.question.trim(), constraints: e.constraints.trim(), missing: e.missing, proposal: undefined, ...(lead.followUp ? { followUp: { ...lead.followUp, status: 'stopped', reason: 'Nouvelle validation nécessaire.' } } : {}) })
    case 'ProspectQualified':
      requireThat(['received', 'clarify'].includes(lead.stage), 'Clarifiez la demande avant une nouvelle qualification.')
      qualification()
      return save(tx, lead, 'Qualification vérifiée', e.reason, { stage: 'qualified' })
    case 'ProspectProposed': {
      requireThat(lead.stage === 'qualified', 'La demande doit être qualifiée.')
      const service = qualification(), authority = tx.profile.schedule.authority
      requireThat(requirementMet({ label: 'Agenda', status: authority.status }, tx.simulated), 'Agenda de référence à vérifier.')
      const start = new Date(e.start)
      requireThat(Number.isFinite(start.getTime()) && start > tx.now, 'Créneau futur valide requis.')
      if (authority.value === 'novia') requireThat(prospectSlots(tx.state, tx.profile, lead.serviceId, start, tx.now, tx.simulated).some(t => t.toISOString() === start.toISOString()), 'Créneau NOVIA indisponible ou paramètres non vérifiés.')
      else requireThat(e.externalChecked && e.externalReference.trim(), 'Vérification humaine et référence externe requises ; aucune disponibilité temps réel.')
      return save(tx, lead, 'Proposition locale à valider', e.reason, { stage: 'proposed', proposal: { start: start.toISOString(), authority: authority.value, serviceId: service.id, price: service.price, durationMin: service.durationMin, reference: e.externalReference.trim(), checkedAt: tx.at } })
    }
    case 'ProspectAwaiting':
      requireThat(lead.stage === 'proposed', 'Une proposition à valider est requise.')
      qualification()
      requireThat(lead.proposal && lead.proposal.price === tx.profile.services.items.find(s => s.id === lead.serviceId)?.price && lead.proposal.authority === tx.profile.schedule.authority.value, 'Proposition modifiée ou obsolète : vérifiez-la avant validation.')
      return save(tx, lead, 'Proposition validée en simulation, attente', e.reason, { stage: 'waiting' })
    case 'ProspectConverted': {
      requireThat(lead.stage === 'waiting' && lead.proposal, 'Validez d’abord la proposition.')
      const service = qualification(), proposal = lead.proposal!, authority = tx.profile.schedule.authority
      requireThat(requirementMet({ label: 'Agenda', status: authority.status }, tx.simulated) && authority.value === proposal.authority, 'L’agenda de référence a changé : nouvelle proposition nécessaire.')
      requireThat(service.id === proposal.serviceId && service.price === proposal.price && service.durationMin === proposal.durationMin, 'Prestation modifiée : nouvelle proposition nécessaire.')
      if (authority.value !== 'novia') requireThat(e.externalChecked && proposal.reference, 'Revérifiez humainement l’agenda externe juste avant de confirmer.')
      requireThat(!prospectsOf(tx.state).some(x => authority.value !== 'novia' && proposal.reference && x.externalBookingRef === `${authority.value}:${proposal.reference}`), 'Cette référence de réservation est déjà rattachée.')
      let a = e.appointmentId ? tx.appointment(e.appointmentId) : undefined
      if (e.appointmentId) requireThat(a && a.customerId === lead.customerId && a.serviceId === lead.serviceId && a.start === proposal.start && a.price === proposal.price && a.durationMin === proposal.durationMin && ['booked', 'confirmed', 'showed'].includes(a.status), 'Le rendez-vous ne correspond pas à cette demande.')
      else {
        if (authority.value === 'novia') requireThat(prospectSlots(tx.state, tx.profile, lead.serviceId, new Date(proposal.start), tx.now, tx.simulated).some(t => t.toISOString() === proposal.start), 'Ce créneau NOVIA n’est plus disponible.')
        a = createBooking(tx, { ...tx.input, type: 'BookingCreated', customerId: lead.customerId, serviceId: lead.serviceId, start: proposal.start, leadSource: lead.source, origin: 'pro' })
      }
      requireThat(!prospectsOf(tx.state).some(x => x.appointmentId === a!.id), 'Ce rendez-vous est déjà rattaché à une autre demande.')
      stopRun(tx, lead, 'Demande convertie : arrêt du suivi.')
      return save(tx, lead, 'Réservation rattachée, pas un encaissement', e.reason, { stage: 'converted', appointmentId: a!.id, ...(authority.value !== 'novia' ? { externalBookingRef: `${authority.value}:${proposal.reference}` } : {}), ...(lead.followUp ? { followUp: { ...lead.followUp, status: 'stopped', reason: 'Conversion enregistrée.' } } : {}) })
    }
    case 'ProspectClosed':
      if (e.closure === 'duplicate') requireThat(e.duplicateOf && e.duplicateOf !== lead.id && prospectsOf(tx.state).some(x => x.id === e.duplicateOf && x.customerId === lead.customerId && (!x.serviceId || !lead.serviceId || x.serviceId === lead.serviceId)), 'Demande d’origine requise pour classer un doublon.')
      stopRun(tx, lead, 'Demande clôturée.')
      return save(tx, lead, 'Clôture', e.reason, { stage: 'closed', closure: e.closure, ...(e.duplicateOf ? { duplicateOf: e.duplicateOf } : {}), ...(lead.followUp ? { followUp: { ...lead.followUp, status: 'stopped', reason: 'Demande clôturée.' } } : {}) })
    case 'ProspectFollowUpScheduled': {
      requireThat(lead.stage === 'waiting', 'Une proposition validée en attente est requise.')
      qualification()
      requireThat(!lead.followUp || tx.state.runs.find(r => r.id === lead.followUp!.runId)?.messagesSent === 0, 'Le plafond E1 d’une relance par demande est atteint.')
      const why = prospectFollowUpBlock(tx.state, tx.profile, lead, nextSendWindowStart(tx.now, tx.state.settings.sendWindow, tx.tz), tx.simulated)
      requireThat(!why, why ?? '')
      requireThat(tx.profile.rules.w01.followUpDelayHours > 0 && tx.profile.rules.w01.maxFollowUps > 0, 'Délai et plafond W01 vérifiés nécessaires.')
      const dueAt = nextSendWindowStart(new Date(tx.now.getTime() + tx.profile.rules.w01.followUpDelayHours * 3600000), tx.state.settings.sendWindow, tx.tz).toISOString()
      const runId = lead.followUp?.runId ?? tx.id('r')
      tx.update(s => ({ ...s, runs: [...s.runs.filter(r => r.id !== runId), { id: runId, businessId: s.businessId, workflow: 'W01', customerId: lead.customerId, state: 'active', step: 'wait', messagesSent: 0, startedAt: tx.at, actions: [...(s.runs.find(r => r.id === runId)?.actions ?? []), { at: tx.at, kind: 'info', label: 'Planification humaine explicite du suivi prospect.' }] }] }))
      return save(tx, lead, 'Suivi prospect planifié explicitement', e.reason, { followUp: { generation: (lead.followUp?.generation ?? 0) + 1, runId, dueAt, status: 'planned', reason: 'Relance locale promotionnelle, jamais un envoi réel.' } })
    }
  }
}
