import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSalesSession, type SalesSession } from './session'
import { demoStore } from '../store'

let session: SalesSession
const network = { fetch: vi.fn(), xhr: vi.fn(), ws: vi.fn() }
beforeEach(() => {
  session = createSalesSession()
  vi.stubGlobal('fetch', network.fetch)
  vi.stubGlobal('XMLHttpRequest', network.xhr)
  vi.stubGlobal('WebSocket', network.ws)
})
afterEach(() => {
  for (const spy of Object.values(network)) expect(spy).not.toHaveBeenCalled()
  vi.unstubAllGlobals()
  session.dispose()
})

describe('Lot B.1 — scènes commerciales avec le moteur NOVIA existant', () => {
  it('l’annulation devient une réservation après pause et revérification, jamais un paiement', async () => {
    const before = session.novia.pro.revenueAttribution().totals.confirmed
    await session.execute('propose')
    expect(session.snapshot().state.runs.find(r => r.id === 'run-seed-w03-c11')!.messagesSent).toBe(1)
    await session.execute('takeover')
    expect(session.snapshot().state.runs.find(r => r.id === 'run-seed-w03-c11')!.state).toBe('paused')
    await session.execute('release')
    await session.execute('recover')
    const s = session.snapshot()
    const a = s.state.appointments.find(a => a.id === s.results.recoveredId)!
    expect(a.attribution).toBe('cancellation_recovery')
    expect(a.status).toBe('booked')
    expect(a.paymentProof).toBeUndefined()
    expect(s.state.runs.find(r => r.id === 'run-seed-w03-c11')!.state).toBe('completed')
    expect(session.novia.pro.revenueAttribution().totals.confirmed).toBe(before)
  })

  it('STOP est reçu comme message et ajoute une opposition sourcée sans inventer un retrait de consentement', async () => {
    const before = session.novia.snapshot().customers.find(c => c.id === 'c13')!
    await session.execute('stop')
    const s = session.snapshot().state
    const c = s.customers.find(c => c.id === 'c13')!
    expect(s.conversations.find(c => c.id === 'conv-c13')!.messages.at(-1)).toMatchObject({ from: 'client', body: 'STOP' })
    expect(c.consents.at(-1)).toMatchObject({ state: 'opposed', source: 'inbound_stop', purpose: 'marketing', channel: 'sms' })
    expect(c.consents.at(-1)!.proofRef).toMatch(/message novia-demo:/)
    expect(c.optOut).toBe(true)
    expect(c.consent.transactional).toBe(before.consent.transactional)
    expect(c.consent.marketing).toBe(before.consent.marketing)
    expect(session.canInitiate()).toBe(false)
    expect(s.journal.some(j => j.customerId === 'c13' && j.label.includes('STOP'))).toBe(true)
  })

  it('les tentatives de relance et le retour de la main humaine ne réactivent rien après STOP', async () => {
    await session.execute('stop')
    await session.execute('checkStop')
    const s = session.snapshot()
    expect(s.results.stopCheck!.after).toBe(s.results.stopCheck!.before)
    const run = s.state.runs.find(r => r.id === 'run-seed-w04-c13')!
    expect(run.state).toBe('stopped')
    expect(run.actions.some(a => /STOP|opposition/i.test(a.label))).toBe(true)
    const count = s.state.messages.length
    await session.novia.demo!.advanceRecovery(run.id)
    expect(session.novia.snapshot().messages).toHaveLength(count)
  })

  it('réponse demandée et confirmation transactionnelle restent simulées, sans lever STOP', async () => {
    await session.execute('stop')
    await session.execute('checkStop')
    await session.execute('service')
    expect(session.snapshot().results.serviceKind).toBe('faq')
    const before = session.novia.snapshot().messages.length
    await session.execute('booking')
    const s = session.snapshot()
    const c = s.state.customers.find(c => c.id === 'c13')!
    const messages = s.state.messages.slice(before)
    expect(messages.length).toBeGreaterThan(0)
    expect(messages.every(m => m.purpose.startsWith('W02') && m.status === 'simulated')).toBe(true)
    expect(s.state.appointments.find(a => a.id === s.results.requestedId)!.status).toBe('booked')
    expect(c.optOut).toBe(true)
    expect(c.consents.some(c => c.source === 'explicit_resubscribe')).toBe(false)
    expect(session.canInitiate()).toBe(false)
  })

  it('la scène Voice reste unique même après deux clics concurrents ou un retour d’étape', async () => {
    const before = session.novia.snapshot()
    await Promise.all([session.execute('voice'), session.execute('voice')])
    await session.execute('voice')
    const s = session.novia.snapshot()
    expect(s.calls).toHaveLength(before.calls.length + 1)
    expect(s.appointments).toHaveLength(before.appointments.length + 1)
    expect(s.calls[0].callerName).toBe('Margaux Leroy')
  })

  it('absence et SmartFill utilisent l’attribution existante et excluent STOP/absence d’accord/main humaine', async () => {
    const funnel = session.novia.pro.previewSmartFill('o-sf-slot')!
    expect(funnel.contactable.some(c => ['c16', 'c17', 'c20'].includes(c.id))).toBe(false)
    await session.execute('smartfill')
    await session.execute('absence')
    const s = session.snapshot()
    expect(s.state.appointments.find(a => a.id === s.results.absenceId)!.attribution).toBe('noshow_recovery')
    const o = s.state.opportunities.find(o => o.id === 'o-sf-slot')!
    expect(o.status).toBe('won')
    expect(s.state.appointments.find(a => a.id === o.resultAppointmentId)!.attribution).toBe('smartfill')
    const active = s.state.appointments.filter(a => a.status === 'booked' || a.status === 'confirmed')
    expect(new Set(active.map(a => a.start)).size).toBe(active.length)
  })

  it('le reset reconstruit exactement le scénario, les identifiants et les écritures simulées', async () => {
    const initial = JSON.stringify(session.snapshot())
    const play = async () => { await session.execute('stop'); await session.execute('checkStop'); await session.execute('service'); await session.execute('booking'); await session.execute('voice') }
    await play()
    const first = JSON.stringify(session.snapshot())
    session.reset()
    expect(JSON.stringify(session.snapshot())).toBe(initial)
    await play()
    expect(JSON.stringify(session.snapshot())).toBe(first)
    session.reset()
    session.reset()
    expect(JSON.stringify(session.snapshot())).toBe(initial)
  })

  it('les scènes et leur remise à zéro ne modifient jamais la démo historique', async () => {
    const history = JSON.stringify(demoStore.read())
    await session.execute('stop')
    await session.execute('smartfill')
    await session.execute('absence')
    await session.execute('voice')
    session.reset()
    expect(JSON.stringify(demoStore.read())).toBe(history)
  })

  it('refuse une scène jouée dans le mauvais ordre, sans fabrication de résultat', async () => {
    const before = JSON.stringify(session.novia.snapshot())
    await expect(session.execute('recover')).rejects.toThrow('précédentes')
    expect(JSON.stringify(session.novia.snapshot())).toBe(before)
    expect(session.snapshot().completed).toEqual([])
  })

  it('le parcours guidé complet partage un agenda unique sans collision de réservation', async () => {
    for (const action of ['propose', 'takeover', 'release', 'recover', 'smartfill', 'absence', 'stop', 'checkStop', 'service', 'booking', 'voice'] as const) await session.execute(action)
    expect(session.snapshot().completed).toHaveLength(11)
    const s = session.snapshot().state
    expect(s.opportunities.find(o => o.id === 'o-sf-slot')!.status).toBe('won')
    const active = s.appointments.filter(a => a.status === 'booked' || a.status === 'confirmed').sort((a, b) => a.start.localeCompare(b.start))
    for (let i = 1; i < active.length; i++) expect(new Date(active[i - 1].start).getTime() + active[i - 1].durationMin * 60000).toBeLessThanOrEqual(new Date(active[i].start).getTime())
    expect(session.novia.pro.revenueAttribution().totals.confirmed).toBe(session.beforeRevenue.confirmed)
  })
})
