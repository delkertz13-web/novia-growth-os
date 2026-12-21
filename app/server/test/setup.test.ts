/** Lot D : HTTP, PostgreSQL, authentification et moteur réels ; données synthétiques. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { emptySetup, type SetupSection } from '../../src/config/setup'
import { contact, setup, T0, pro } from './fixtures'
import { device, startServer } from './http-client'
import { hasPg } from './pg'

describe.skipIf(!hasPg())('D : configuration des établissements', () => {
  let t: Awaited<ReturnType<typeof setup>>, server: Awaited<ReturnType<typeof startServer>>
  let owner: ReturnType<typeof device>, employee: ReturnType<typeof device>, other: ReturnType<typeof device>
  const A = '/api/b/d-a', B = '/api/b/d-b'
  beforeEach(async () => {
    t = await setup({ businesses: [{ id: 'd-a' }, { id: 'd-b', verified: true }] })
    server = await startServer(t)
    owner = device(server.base); employee = device(server.base); other = device(server.base)
    await owner.acceptInvitation(await server.auth.createInvitation('d-a', 'OWNER', 'Propriétaire synthétique', 'system:test'))
    await employee.acceptInvitation(await server.auth.createInvitation('d-a', 'PRO', 'Employée synthétique', 'system:test'))
    await other.acceptInvitation(await server.auth.createInvitation('d-b', 'OWNER', 'Autre synthétique', 'system:test'))
  })
  afterEach(async () => { await server.close(); await t.close() })
  async function patch(d: typeof owner, b: string, section: SetupSection, edit: (data: ReturnType<typeof emptySetup>['sections'][SetupSection]) => void) {
    const r = await d.call('GET', b + '/onboarding')
    const c = r.body.profile.setup ?? emptySetup(), data = structuredClone(c.sections[section])
    edit(data)
    return d.call('PUT', b + '/profile/setup', { value: { expectedVersion: c.version, section, data, note: 'Source synthétique' } })
  }
  const book = async (n: number) => {
    const result = await other.call('POST', B + '/commands', { type: 'BookingCreated', serviceId: 'pose', start: new Date(T0.getTime() + (n + 1) * 3600000).toISOString(), contact: contact(n), leadSource: 'manual', origin: 'pro', marketingConsent: { granted: true, proofRef: 'Preuve de test synthétique' } })
    expect(result.body.result.ok).toBe(true)
    return (await t.app.snapshot('d-b')).state.appointments.find(a => a.customerId === (result.body.result.value?.customer?.id)) ?? (await t.app.snapshot('d-b')).state.appointments.at(-1)!
  }
  it('sauvegarde, reprise authentifiée et audit sans promotion implicite vers vérifié', async () => {
    expect((await patch(owner, A, 'business', data => { data.sector = { value: 'Esthétique synthétique', status: 'estimated' } })).status).toBe(200)
    const journey = { mode: 'self', step: 'prestations', visited: ['depart', 'prestations'] }
    expect((await owner.call('PUT', A + '/profile/setup', { value: { expectedVersion: 1, section: 'journey', data: journey } })).status).toBe(200)
    const second = device(server.base, owner.authenticator)
    expect((await second.login()).status).toBe(200)
    const o = (await second.call('GET', A + '/onboarding')).body
    expect(o.profile.setup.sections.business.sector).toEqual({ value: 'Esthétique synthétique', status: 'estimated' })
    expect(o.profile.setup.journey).toEqual(journey)
    expect(o.profile.setup.version).toBe(2)
    expect(o.profileMeta.updatedBy).toMatch(/^user:/)
    const audit = await t.app.auditLog('d-a')
    expect(audit.filter(a => a.action === 'profile.updated').length).toBe(2)
  })
  it('un ancien formulaire ne peut écraser le nouveau ; transaction invalide sans écriture partielle', async () => {
    const initial = emptySetup()
    expect((await patch(owner, A, 'business', data => { data.sector = { value: 'Activité synthétique', status: 'verified' } })).status).toBe(200)
    const stale = await owner.call('PUT', A + '/profile/setup', { value: { expectedVersion: 0, section: 'business', data: initial.sections.business, note: '' } })
    expect(stale.status).toBe(400)
    expect(stale.body.error).toMatch(/autre écran/)
    const before = (await owner.call('GET', A + '/revision')).body.revision
    expect((await patch(owner, A, 'campaigns', data => { data.marketingOptional = { value: false, status: 'verified' } })).status).toBe(400)
    expect((await owner.call('GET', A + '/revision')).body.revision).toBe(before)
    expect((await owner.call('GET', A + '/onboarding')).body.profile.setup.sections.business.sector.value).toBe('Activité synthétique')
    const stored = (await owner.call('GET', A + '/onboarding')).body.profile
    stored.setup.sections.business.sector.value = 'Écrasement par ancien client'
    expect((await owner.call('PUT', A + '/profile', { profile: stored })).status).toBe(400)
    delete stored.setup
    expect((await owner.call('PUT', A + '/profile', { profile: stored })).status).toBe(200)
    expect((await owner.call('GET', A + '/onboarding')).body.profile.setup.sections.business.sector.value).toBe('Activité synthétique')
  })
  it('OWNER/PRO et RLS restent appliqués, même avec le mode accompagné', async () => {
    expect((await patch(employee, A, 'business', data => { data.sector = { value: 'X', status: 'verified' } })).status).toBe(403)
    expect((await owner.call('GET', B + '/onboarding')).status).toBe(403)
    expect((await other.call('PUT', A + '/profile/setup', { value: {} })).status).toBe(403)
    const rows = await t.db.businessTx('d-a', c => c.query('select business_id from business_profiles'))
    expect(rows.rows.map(r => r.business_id)).toEqual(['d-a'])
    expect((await patch(owner, A, 'domains', data => { data.reputation = { value: 'yes', status: 'verified' } })).status).toBe(200)
    const o = (await owner.call('GET', A + '/onboarding')).body
    expect(Object.values(o.settings.automations).every(v => v === false)).toBe(true)
    expect((await t.app.snapshot('d-a')).state.messages).toEqual([])
  })
  it('une responsabilité externe bloque réellement la confirmation, NOVIA vérifiée la permet en shadow uniquement', async () => {
    expect((await patch(other, B, 'responsibilities', data => { data.booking = { value: 'external', status: 'verified' } })).status).toBe(200)
    await book(1)
    expect((await t.app.snapshot('d-b')).state.messages).toHaveLength(0)
    expect((await t.app.shadowDecisions('d-b')).some(d => d.result === 'BLOCKED' && /responsable vérifié/.test(d.reason))).toBe(true)
    expect((await patch(other, B, 'responsibilities', data => { data.booking = { value: 'novia', status: 'verified' } })).status).toBe(200)
    await book(3)
    const messages = (await t.app.snapshot('d-b')).state.messages
    expect(messages).toHaveLength(1)
    expect(messages[0].status).toBe('shadow')
  })
  it('responsabilité relue à l’échéance ; un STOP n’est jamais levé par la configuration', async () => {
    const a = await book(1)
    t.clock.set(new Date(T0.getTime() + 4 * 3600000))
    expect((await t.app.command('d-b', pro, { type: 'AttendanceRecorded', appointmentId: a.id, attended: false, statusSource: 'cockpit' })).value.ok).toBe(true)
    const state = (await t.app.snapshot('d-b')).state
    const run = state.runs.find(r => r.appointmentId === a.id)!
    expect(run).toBeDefined()
    expect((await patch(other, B, 'responsibilities', data => { data.recoveryAbsence = { value: '', status: 'unknown' } })).status).toBe(200)
    const before = (await t.app.snapshot('d-b')).state.messages.length
    t.clock.set(new Date(T0.getTime() + 7 * 3600000))
    await t.app.withBusiness('d-b', pro, u => u.engine.execute({ type: 'SequenceStepDue', runId: run.id, source: 'novia-engine', eventId: 'd-recheck' }))
    expect((await t.app.snapshot('d-b')).state.messages.length).toBe(before)
    await t.app.ingest('d-b', pro, { type: 'InboundMessageReceived', customerId: a.customerId, channel: 'sms', body: 'STOP', source: 'pilot-test', eventId: 'd-stop', occurredAt: t.clock.now().toISOString() })
    expect((await patch(other, B, 'responsibilities', data => { data.recoveryAbsence = { value: 'novia', status: 'verified' } })).status).toBe(200)
    const c = (await t.app.snapshot('d-b')).state.customers.find(c => c.id === a.customerId)!
    expect(c.optOut).toBe(true)
    expect(c.consents.at(-1)).toMatchObject({ state: 'opposed', source: 'inbound_stop' })
  })
})
