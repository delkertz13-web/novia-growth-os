/**
 * G1A qualification fixture. No HTTP client, token, browser import or GHL activation.
 * This is a contract test bench, never a production adapter or message transport.
 */
export type Actor = { tenantId: string; role: 'owner' | 'staff' | 'viewer' }
export type ReviewHistory = 'unknown' | 'none_verified' | 'deposited_verified'
export type Contact = {
  id: string
  ghlId: string
  stop: boolean
  marketingConsent: boolean
  humanTakeover: boolean
  reviewHistory: ReviewHistory
  lastReviewInviteAt?: string
  reviewLinkClickedAt?: string
  reviewDepositedAt?: string
  reviewProof?: string
}
export type Appointment = {
  id: string
  ghlId: string
  contactId: string
  start: string
  status: 'booked' | 'cancelled' | 'completed' | 'no_show'
  version: number
  price: number
  paymentProof?: string
}
export type Opportunity = { id: string; sourceAppointmentId: string; amount: number; status: 'open' | 'won' | 'closed'; at: string }
export type LocationFixture = {
  tenantId: string
  locationId: string
  contacts: Contact[]
  appointments: Appointment[]
  opportunities?: Opportunity[]
  fetchedAt: string
  authoritativeCalendar: 'ghl' | 'external'
}
export type PlannedMessage = {
  key: string
  contactId: string
  appointmentId?: string
  purpose: 'marketing' | 'transactional'
  state: 'planned' | 'cancelled'
}
type Rating = { appointmentId: string; contactId: string; score: number; answeredAt: string }
type Location = LocationFixture & {
  planned: PlannedMessage[]
  ratings: Rating[]
  alerts: string[]
  seenEvents: Set<string>
  commands: Map<string, unknown>
  invitations: { contactId: string; at: string; state: 'planned' | 'sent' }[]
  rewards: Set<string>
}

export class G1ASimulator {
  private readonly locations = new Map<string, Location>()

  constructor(fixtures: LocationFixture[]) {
    for (const fixture of fixtures) {
      if (this.locations.has(fixture.locationId)) throw new Error('duplicate location')
      this.locations.set(fixture.locationId, {
        ...structuredClone(fixture), planned: [], ratings: [], alerts: [],
        seenEvents: new Set(), commands: new Map(), invitations: [], rewards: new Set(),
      })
    }
  }

  private location(actor: Actor, locationId: string, write = false): Location {
    const loc = this.locations.get(locationId)
    if (!loc || loc.tenantId !== actor.tenantId) throw new Error('forbidden: tenant/location')
    if (write && actor.role === 'viewer') throw new Error('forbidden: role')
    return loc
  }

  read(actor: Actor, locationId: string, now: string) {
    const loc = this.location(actor, locationId)
    return {
      source: 'GHL fixture' as const,
      fetchedAt: loc.fetchedAt,
      freshness: Date.parse(now) - Date.parse(loc.fetchedAt) <= 5 * 60_000 ? 'fresh' as const : 'stale' as const,
      authoritativeCalendar: loc.authoritativeCalendar,
      contacts: structuredClone(loc.contacts), appointments: structuredClone(loc.appointments),
      planned: structuredClone(loc.planned), ratings: structuredClone(loc.ratings),
      alerts: [...loc.alerts], invitations: structuredClone(loc.invitations),
    }
  }

  /** A planned intent is never an actual send. No fallback to the E2 transport exists. */
  planMessage(actor: Actor, locationId: string, request: {
    key: string; contactId: string; appointmentId?: string; purpose: 'marketing' | 'transactional'
  }) {
    const loc = this.location(actor, locationId, true)
    const prior = loc.commands.get(`message:${request.key}`)
    if (prior) {
      const previous = prior as PlannedMessage
      if (previous.contactId !== request.contactId || previous.appointmentId !== request.appointmentId || previous.purpose !== request.purpose)
        throw new Error('idempotency key conflict')
      return previous
    }
    const contact = loc.contacts.find(c => c.id === request.contactId)
    if (!contact) throw new Error('contact unknown')
    if (contact.stop || contact.humanTakeover) throw new Error('blocked: STOP or human takeover')
    if (request.purpose === 'marketing' && !contact.marketingConsent) throw new Error('blocked: consent')
    if (request.appointmentId) {
      const appointment = loc.appointments.find(a => a.id === request.appointmentId)
      if (!appointment || appointment.contactId !== contact.id || appointment.status !== 'booked') throw new Error('obsolete appointment')
    }
    const planned: PlannedMessage = { ...request, state: 'planned' }
    loc.planned.push(planned)
    loc.commands.set(`message:${request.key}`, planned)
    return planned
  }

  /** Simulates an already verified webhook envelope; verification itself is a G1B gate. */
  ingestVerifiedEvent(actor: Actor, locationId: string, event: {
    id: string; kind: 'appointment' | 'stop' | 'human_takeover'; contactId: string
    appointmentId?: string; status?: Appointment['status']; version?: number; start?: string
  }, signatureValid: boolean) {
    const loc = this.location(actor, locationId, true)
    if (!signatureValid) throw new Error('invalid webhook signature')
    if (loc.seenEvents.has(event.id)) return 'duplicate'
    const contact = loc.contacts.find(c => c.id === event.contactId)
    if (!contact) throw new Error('contact unknown')
    if (event.kind === 'appointment') {
      const appointment = loc.appointments.find(a => a.id === event.appointmentId && a.contactId === contact.id)
      if (!appointment || event.version === undefined || !event.status) throw new Error('invalid appointment event')
      if (event.version <= appointment.version) { loc.seenEvents.add(event.id); return 'stale' }
      const moved = event.start !== undefined && event.start !== appointment.start
      appointment.version = event.version
      appointment.status = event.status
      if (event.start) appointment.start = event.start
      if (event.status !== 'booked' || moved) {
        for (const message of loc.planned) if (message.appointmentId === appointment.id) message.state = 'cancelled'
      }
    } else {
      if (event.kind === 'stop') contact.stop = true
      if (event.kind === 'human_takeover') contact.humanTakeover = true
      for (const message of loc.planned) if (message.contactId === contact.id) message.state = 'cancelled'
    }
    loc.seenEvents.add(event.id)
    return 'applied'
  }

  /** GHL is master; an external/old snapshot cannot create a booking. */
  book(actor: Actor, locationId: string, request: {
    key: string; id: string; contactId: string; start: string; price: number; now: string
  }) {
    const loc = this.location(actor, locationId, true)
    const prior = loc.commands.get(`book:${request.key}`)
    if (prior) {
      const previous = prior as Appointment
      if (previous.id !== request.id || previous.contactId !== request.contactId || previous.start !== request.start || previous.price !== request.price)
        throw new Error('idempotency key conflict')
      return previous
    }
    if (loc.authoritativeCalendar !== 'ghl') throw new Error('human check required: external calendar')
    if (Date.parse(request.now) - Date.parse(loc.fetchedAt) > 5 * 60_000) throw new Error('stale availability')
    if (!loc.contacts.some(c => c.id === request.contactId)) throw new Error('contact unknown')
    if (loc.appointments.some(a => a.start === request.start && a.status === 'booked')) throw new Error('slot conflict')
    const appointment: Appointment = { id: request.id, ghlId: `fixture-${request.id}`, contactId: request.contactId,
      start: request.start, status: 'booked', version: 1, price: request.price }
    loc.appointments.push(appointment)
    loc.commands.set(`book:${request.key}`, appointment)
    return appointment
  }

  /** A timeout remains uncertain until an authoritative read resolves it. */
  reconcileTimeout(actor: Actor, locationId: string, key: string, observedExternalId?: string) {
    const loc = this.location(actor, locationId, true)
    if (!observedExternalId) return { state: 'needs_review' as const }
    const result = { state: 'reconciled' as const, externalId: observedExternalId }
    loc.commands.set(`reconciled:${key}`, result)
    return result
  }

  recordRating(actor: Actor, locationId: string, rating: Rating) {
    const loc = this.location(actor, locationId, true)
    const appt = loc.appointments.find(a => a.id === rating.appointmentId && a.contactId === rating.contactId)
    if (!appt || appt.status !== 'completed') throw new Error('service not attested')
    if (!Number.isInteger(rating.score) || rating.score < 1 || rating.score > 10) throw new Error('invalid rating')
    const prior = loc.ratings.find(r => r.appointmentId === rating.appointmentId)
    if (prior) {
      if (prior.score !== rating.score || prior.answeredAt !== rating.answeredAt) throw new Error('rating correction requires explicit review')
      return prior
    }
    loc.ratings.push({ ...rating })
    if (rating.score <= 6) loc.alerts.push(`satisfaction:${rating.appointmentId}`)
    return rating
  }

  /** Historical gating is retained for simulation but cannot plan an invitation. */
  planReviewInvitation(actor: Actor, locationId: string, request: {
    contactId: string; at: string; policy: 'historical_7_to_10' | 'neutral'
  }) {
    const loc = this.location(actor, locationId, true)
    if (request.policy === 'historical_7_to_10') throw new Error('blocked: review gating')
    const contact = loc.contacts.find(c => c.id === request.contactId)
    if (!contact) throw new Error('contact unknown')
    if (contact.stop || contact.humanTakeover || !contact.marketingConsent) throw new Error('blocked: contact policy')
    if (contact.reviewHistory === 'unknown') throw new Error('review history needs verification')
    if (contact.reviewHistory === 'deposited_verified') throw new Error('review already verified')
    const existing = loc.invitations.find(i => i.contactId === contact.id && i.at === request.at)
    if (existing) return existing
    if (loc.invitations.some(i => i.contactId === contact.id && i.state === 'planned')) throw new Error('review invitation already planned')
    if (contact.lastReviewInviteAt && Date.parse(request.at) - Date.parse(contact.lastReviewInviteAt) < 90 * 86_400_000)
      throw new Error('review invitation cooldown')
    const invitation = { contactId: contact.id, at: request.at, state: 'planned' as const }
    loc.invitations.push(invitation)
    return invitation
  }

  confirmReviewInvitationSent(actor: Actor, locationId: string, contactId: string, at: string) {
    const loc = this.location(actor, locationId, true)
    const invitation = loc.invitations.find(i => i.contactId === contactId && i.at === at)
    const contact = loc.contacts.find(c => c.id === contactId)
    if (!invitation || !contact) throw new Error('invitation unknown')
    if (contact.stop || contact.humanTakeover || !contact.marketingConsent) throw new Error('blocked: contact policy')
    invitation.state = 'sent'
    contact.lastReviewInviteAt = at
    return invitation
  }

  observeReview(actor: Actor, locationId: string, contactId: string, observation: {
    kind: 'link_clicked' | 'deposit_verified'; at: string; proof?: string
  }) {
    const loc = this.location(actor, locationId, true)
    const contact = loc.contacts.find(c => c.id === contactId)
    if (!contact) throw new Error('contact unknown')
    if (observation.kind === 'link_clicked') contact.reviewLinkClickedAt = observation.at
    if (observation.kind === 'deposit_verified') {
      if (!observation.proof) throw new Error('review proof required')
      contact.reviewHistory = 'deposited_verified'
      contact.reviewProof = observation.proof
      contact.reviewDepositedAt = observation.at
    }
    return contact.reviewHistory
  }

  rewardReferral(actor: Actor, locationId: string, referralId: string, verified: boolean) {
    const loc = this.location(actor, locationId, true)
    if (!verified) throw new Error('referral not verified')
    loc.rewards.add(referralId)
    return loc.rewards.size
  }

  financialSummary(actor: Actor, locationId: string, period: { from: string; to: string }) {
    const loc = this.location(actor, locationId)
    const within = (date: string) => date >= period.from && date < period.to
    const unique = new Map(loc.appointments.filter(a => within(a.start)).map(a => [a.id, a]))
    const sum = [...unique.values()].reduce((sum, a) => {
      if (a.status === 'booked') sum.booked += a.price
      if (a.status === 'completed') {
        if (a.paymentProof) sum.confirmed += a.price
        else sum.booked += a.price
      }
      return sum
    }, { booked: 0, confirmed: 0 })
    const groups = new Map<string, Opportunity[]>()
    for (const o of loc.opportunities ?? []) if (within(o.at)) groups.set(o.sourceAppointmentId, [...(groups.get(o.sourceAppointmentId) ?? []), o])
    let potential = 0
    for (const group of groups.values()) {
      if (group.some(o => o.status === 'won')) continue
      potential += group.find(o => o.status === 'open')?.amount ?? 0
    }
    return { source: 'GHL fixture' as const, period, potential, ...sum }
  }
}

/** Fail-closed policy used by the synthetic bench; GHL response behavior is unverified. */
export function classifyGatewayFailure(status: number) {
  if (status === 401 || status === 403) return 'disable_writes_and_reauthorize' as const
  if (status === 429) return 'wait_and_reconcile' as const
  if (status === 409) return 'conflict_review' as const
  if (status >= 500) return 'read_before_retry' as const
  return 'reject_and_review' as const
}
