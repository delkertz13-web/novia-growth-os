import { describe, expect, it } from 'vitest'
import { G1ASimulator, classifyGatewayFailure, type Actor, type LocationFixture } from './simulator'

const t0 = '2026-01-10T09:00:00.000Z'
const t1 = '2026-01-11T09:00:00.000Z'
const ownerA: Actor = { tenantId: 'salon-a', role: 'owner' }
const ownerB: Actor = { tenantId: 'salon-b', role: 'owner' }
const base: LocationFixture = {
  tenantId: 'salon-a', locationId: 'location-a', fetchedAt: t0, authoritativeCalendar: 'ghl',
  contacts: [
    { id: 'alice', ghlId: 'ghl-alice', stop: false, marketingConsent: true, humanTakeover: false, reviewHistory: 'none_verified' },
    { id: 'brune', ghlId: 'ghl-brune', stop: false, marketingConsent: true, humanTakeover: false, reviewHistory: 'unknown' },
  ],
  appointments: [
    { id: 'a1', ghlId: 'ghl-a1', contactId: 'alice', start: t1, status: 'booked', version: 1, price: 80 },
    { id: 'a2', ghlId: 'ghl-a2', contactId: 'alice', start: '2026-01-09T09:00:00.000Z', status: 'completed', version: 1, price: 60, paymentProof: 'synthetic-proof' },
  ],
  opportunities: [
    { id: 'opp-1', sourceAppointmentId: 'lost-1', amount: 70, status: 'open', at: t0 },
    { id: 'opp-2', sourceAppointmentId: 'lost-1', amount: 70, status: 'open', at: t0 },
  ],
}
const setup = () => new G1ASimulator([base, { ...structuredClone(base), tenantId: 'salon-b', locationId: 'location-b' }])

describe('G1A: isolated synthetic gateway contract, no transport', () => {
  it('keeps tenant, role and CRM/agenda source mapping separate', () => {
    const sim = setup()
    expect(() => sim.read(ownerA, 'location-b', t0)).toThrow('forbidden')
    expect(sim.read(ownerB, 'location-b', t0).contacts[0].ghlId).toBe('ghl-alice')
    expect(sim.read(ownerA, 'location-a', t0).source).toBe('GHL fixture')
    expect(sim.read(ownerA, 'location-a', t1).freshness).toBe('stale')
    expect(() => sim.planMessage({ ...ownerA, role: 'viewer' }, 'location-a', { key: 'm', contactId: 'alice', purpose: 'marketing' })).toThrow('role')
  })

  it('plans only one intent per key; STOP and human takeover cancel pending intents', () => {
    const sim = setup()
    const req = { key: 'w01-alice-1', contactId: 'alice', purpose: 'marketing' as const }
    expect(sim.planMessage(ownerA, 'location-a', req)).toBe(sim.planMessage(ownerA, 'location-a', req))
    expect(() => sim.planMessage(ownerA, 'location-a', { ...req, contactId: 'brune' })).toThrow('idempotency key conflict')
    expect(sim.read(ownerA, 'location-a', t0).planned).toHaveLength(1)
    expect(() => sim.ingestVerifiedEvent(ownerA, 'location-a', { id: 'stop-1', kind: 'stop', contactId: 'alice' }, false)).toThrow('signature')
    expect(sim.ingestVerifiedEvent(ownerA, 'location-a', { id: 'stop-1', kind: 'stop', contactId: 'alice' }, true)).toBe('applied')
    expect(sim.ingestVerifiedEvent(ownerA, 'location-a', { id: 'stop-1', kind: 'stop', contactId: 'alice' }, true)).toBe('duplicate')
    expect(sim.read(ownerA, 'location-a', t0).planned[0].state).toBe('cancelled')
    expect(() => sim.planMessage(ownerA, 'location-a', { ...req, key: 'new' })).toThrow('STOP')
    sim.ingestVerifiedEvent(ownerB, 'location-b', { id: 'human-1', kind: 'human_takeover', contactId: 'brune' }, true)
    expect(() => sim.planMessage(ownerB, 'location-b', { key: 'new', contactId: 'brune', purpose: 'marketing' })).toThrow('human takeover')
  })

  it('cancels obsolete reminders on change and ignores late/replayed events; never infers absence', () => {
    const sim = setup()
    sim.planMessage(ownerA, 'location-a', { key: 'reminder-a1', contactId: 'alice', appointmentId: 'a1', purpose: 'transactional' })
    expect(sim.ingestVerifiedEvent(ownerA, 'location-a', { id: 'cancel-a1', kind: 'appointment', contactId: 'alice', appointmentId: 'a1', status: 'cancelled', version: 2 }, true)).toBe('applied')
    expect(sim.read(ownerA, 'location-a', t0).planned[0].state).toBe('cancelled')
    expect(sim.ingestVerifiedEvent(ownerA, 'location-a', { id: 'late-a1', kind: 'appointment', contactId: 'alice', appointmentId: 'a1', status: 'booked', version: 1 }, true)).toBe('stale')
    expect(sim.read(ownerA, 'location-a', t1).appointments[0].status).toBe('cancelled')
    expect(() => sim.planMessage(ownerA, 'location-a', { key: 'late-reminder', contactId: 'alice', appointmentId: 'a1', purpose: 'transactional' })).toThrow('obsolete')
  })

  it('cancels old reminder on reschedule even when the status remains booked', () => {
    const sim = setup()
    sim.planMessage(ownerA, 'location-a', { key: 'old-reminder', contactId: 'alice', appointmentId: 'a1', purpose: 'transactional' })
    expect(sim.ingestVerifiedEvent(ownerA, 'location-a', { id: 'moved-a1', kind: 'appointment', contactId: 'alice', appointmentId: 'a1', status: 'booked', version: 2, start: '2026-01-13T09:00:00.000Z' }, true)).toBe('applied')
    expect(sim.read(ownerA, 'location-a', t0).planned[0].state).toBe('cancelled')
    expect(sim.read(ownerA, 'location-a', t0).appointments[0].start).toBe('2026-01-13T09:00:00.000Z')
  })

  it('allows one booking per slot, rejects stale/external availability, reconciles uncertain timeout', () => {
    const sim = setup()
    const request = { key: 'reserve-1', id: 'a3', contactId: 'alice', start: '2026-01-12T10:00:00.000Z', price: 90, now: t0 }
    expect(sim.book(ownerA, 'location-a', request).id).toBe('a3')
    expect(sim.book(ownerA, 'location-a', request).id).toBe('a3')
    expect(() => sim.book(ownerA, 'location-a', { ...request, contactId: 'brune' })).toThrow('idempotency key conflict')
    expect(() => sim.book(ownerA, 'location-a', { ...request, key: 'reserve-2', id: 'a4', contactId: 'brune' })).toThrow('slot conflict')
    expect(() => sim.book(ownerB, 'location-b', { ...request, key: 'reserve-3', now: t1 })).toThrow('stale')
    expect(sim.reconcileTimeout(ownerA, 'location-a', 'reserve-4').state).toBe('needs_review')
    expect(sim.reconcileTimeout(ownerA, 'location-a', 'reserve-4', 'ghl-observed').state).toBe('reconciled')
    const external = new G1ASimulator([{ ...base, authoritativeCalendar: 'external' }])
    expect(() => external.book(ownerA, 'location-a', request)).toThrow('human check')
  })

  it('records only attested 1–10 scores and alerts low scores without fabricating missing replies', () => {
    const sim = setup()
    expect(() => sim.recordRating(ownerA, 'location-a', { appointmentId: 'a1', contactId: 'alice', score: 8, answeredAt: t0 })).toThrow('not attested')
    expect(() => sim.recordRating(ownerA, 'location-a', { appointmentId: 'a2', contactId: 'alice', score: 11, answeredAt: t0 })).toThrow('invalid')
    const low = { appointmentId: 'a2', contactId: 'alice', score: 4, answeredAt: t0 }
    expect(sim.recordRating(ownerA, 'location-a', low)).toEqual(low)
    sim.recordRating(ownerA, 'location-a', low)
    expect(() => sim.recordRating(ownerA, 'location-a', { ...low, score: 9 })).toThrow('correction requires explicit review')
    expect(sim.read(ownerA, 'location-a', t0).ratings).toHaveLength(1)
    expect(sim.read(ownerA, 'location-a', t0).alerts).toEqual(['satisfaction:a2'])
  })

  it('blocks historic review gating; neutral invitation ignores score and distinguishes click from proven deposit', () => {
    const sim = setup()
    expect(() => sim.planReviewInvitation(ownerA, 'location-a', { contactId: 'alice', at: t0, policy: 'historical_7_to_10' })).toThrow('review gating')
    expect(() => sim.planReviewInvitation(ownerA, 'location-a', { contactId: 'brune', at: t0, policy: 'neutral' })).toThrow('needs verification')
    expect(sim.planReviewInvitation(ownerA, 'location-a', { contactId: 'alice', at: t0, policy: 'neutral' }).state).toBe('planned')
    expect(sim.read(ownerA, 'location-a', t0).contacts[0].lastReviewInviteAt).toBeUndefined()
    expect(sim.confirmReviewInvitationSent(ownerA, 'location-a', 'alice', t0).state).toBe('sent')
    expect(() => sim.planReviewInvitation(ownerA, 'location-a', { contactId: 'alice', at: t1, policy: 'neutral' })).toThrow('cooldown')
    expect(sim.observeReview(ownerA, 'location-a', 'alice', { kind: 'link_clicked', at: t1 })).toBe('none_verified')
    expect(sim.read(ownerA, 'location-a', t0).contacts[0].reviewLinkClickedAt).toBe(t1)
    expect(() => sim.observeReview(ownerA, 'location-a', 'alice', { kind: 'deposit_verified', at: t1 })).toThrow('proof')
    expect(sim.observeReview(ownerA, 'location-a', 'alice', { kind: 'deposit_verified', at: t1, proof: 'synthetic-matched-review-id' })).toBe('deposited_verified')
    expect(() => sim.planReviewInvitation(ownerA, 'location-a', { contactId: 'alice', at: '2026-05-01T09:00:00.000Z', policy: 'neutral' })).toThrow('already verified')
  })

  it('keeps referral reward independent of Google reviews and separates booked from confirmed revenue', () => {
    const sim = setup()
    expect(() => sim.rewardReferral(ownerA, 'location-a', 'ref-1', false)).toThrow('not verified')
    expect(sim.rewardReferral(ownerA, 'location-a', 'ref-1', true)).toBe(1)
    expect(sim.rewardReferral(ownerA, 'location-a', 'ref-1', true)).toBe(1)
    expect(sim.read(ownerA, 'location-a', t0).contacts[0].reviewHistory).toBe('none_verified')
    const period = { from: '2026-01-01T00:00:00.000Z', to: '2026-02-01T00:00:00.000Z' }
    expect(sim.financialSummary(ownerA, 'location-a', period)).toEqual({ source: 'GHL fixture', period, potential: 70, booked: 80, confirmed: 60 })
  })

  it('fails closed on unauthorized, rate-limited and conflicting gateway responses', () => {
    expect(classifyGatewayFailure(401)).toBe('disable_writes_and_reauthorize')
    expect(classifyGatewayFailure(403)).toBe('disable_writes_and_reauthorize')
    expect(classifyGatewayFailure(429)).toBe('wait_and_reconcile')
    expect(classifyGatewayFailure(409)).toBe('conflict_review')
    expect(classifyGatewayFailure(503)).toBe('read_before_retry')
  })
})
