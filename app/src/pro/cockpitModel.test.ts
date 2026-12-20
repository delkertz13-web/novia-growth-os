import { describe, expect, it } from 'vitest'
import { createSalesSession } from '../demo/sales/session'
import { demoProfile } from '../demo/config/profile'
import { agendaEvidence, appointmentEvidence, dataChecks, freeSlotReason, recoveryPresentation } from './cockpitModel'

describe('Cockpit C : données et décisions sans mutation des règles', () => {
  it('ne transforme pas une origine inconnue en annulation ou absence', () => {
    expect(freeSlotReason(undefined)).toMatch(/origine est à vérifier/)
    const s = createSalesSession()
    try {
      const a = s.novia.snapshot().appointments[0]
      expect(freeSlotReason({ ...a, status: 'no_show' })).toMatch(/absence attestée/)
      expect(freeSlotReason({ ...a, status: 'cancelled' })).toMatch(/annulation enregistrée/)
    } finally { s.dispose() }
  })
  it('n’utilise jamais la date de réservation comme fraîcheur Planity', () => {
    const s = createSalesSession()
    try {
      const a = { ...s.novia.snapshot().appointments[0], provenance: 'PLANITY_EXPORT' as const, history: [], bookedAt: '2026-12-20T12:00:00Z' }
      expect(appointmentEvidence(a, false)).toEqual({ origin: 'Export Planity — copie', detail: 'Copie à vérifier dans l’agenda de référence ; disponibilité non garantie.', changedAt: undefined })
      expect(appointmentEvidence(undefined, false).origin).toBe('Origine à vérifier')
      expect(appointmentEvidence(a, true).origin).toBe('Scénario fictif')
    } finally { s.dispose() }
  })

  it('garde une autorité estimée inconnue et ne fabrique pas une répartition des messages', () => {
    const p = structuredClone(demoProfile)
    p.schedule.authority = { value: 'planity', status: 'estimated' }
    p.schedule.externalReminders = { value: true, status: 'unknown' }
    expect(agendaEvidence(p, false)).toMatchObject({ known: false, name: 'À confirmer', reminders: 'Responsable à vérifier' })
    p.schedule.authority.status = 'verified'
    p.schedule.externalReminders.status = 'verified'
    expect(agendaEvidence(p, false)).toMatchObject({ known: true, observed: true, name: 'Planity', freshness: 'Fraîcheur de l’agenda externe non renseignée', reminders: 'Agenda existant : déjà pris en charge' })
    const s = createSalesSession()
    try { expect(dataChecks(p, s.novia.snapshot(), false)).toContain('Vérifier les prestations et leurs montants.') } finally { s.dispose() }
  })

  it('reprendre et rendre la main suit les intentions ; STOP reste bloquant', async () => {
    const s = createSalesSession()
    try {
      await s.execute('propose')
      await s.execute('takeover')
      let state = s.novia.snapshot()
      expect(recoveryPresentation(state.runs.find(r => r.id === 'run-seed-w03-c11')!, state.customers.find(c => c.id === 'c11'), s.novia.profile, true).status).toMatch(/En pause/)
      await s.execute('release')
      await s.execute('stop')
      await s.execute('checkStop')
      state = s.novia.snapshot()
      const p = recoveryPresentation(state.runs.find(r => r.id === 'run-seed-w04-c13')!, state.customers.find(c => c.id === 'c13'), s.novia.profile, true)
      expect(p).toMatchObject({ blocked: true, status: 'Bloqué : opposition STOP' })
      expect(p.agreement).toMatch(/Aucune relance commerciale/)
    } finally { s.dispose() }
  })

  it('le refus réel ferme la proposition, sans réservation ni message ni gain confirmé', async () => {
    const s = createSalesSession()
    try {
      const before = s.novia.snapshot()
      const confirmed = s.novia.pro.revenueAttribution().totals.confirmed
      expect((await s.novia.pro.keepSlotFree('o-sf-slot')).ok).toBe(true)
      const after = s.novia.snapshot()
      expect(after.opportunities.find(o => o.id === 'o-sf-slot')).toMatchObject({ status: 'lost' })
      expect(after.messages).toEqual(before.messages)
      expect(after.appointments).toEqual(before.appointments)
      expect(s.novia.pro.revenueAttribution().totals.confirmed).toBe(confirmed)
    } finally { s.dispose() }
  })

  it('lire le cockpit après l’heure ne déclare aucune absence et conserve les KPI de référence', () => {
    const s = createSalesSession()
    try {
      const before = JSON.stringify(s.novia.snapshot())
      expect(s.novia.pro.cockpit(s.novia.now()).revenue).toMatchObject({ todayBooked: 295, todayConfirmed: 35, toRecover: 80, noviaWonThisMonth: 245 })
      s.novia.pro.cockpit(new Date(s.novia.now().getTime() + 86400000))
      expect(JSON.stringify(s.novia.snapshot())).toBe(before)
    } finally { s.dispose() }
  })
})
