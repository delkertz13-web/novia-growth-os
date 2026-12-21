import { describe, expect, it } from 'vitest'
import { emptySetup, patchSetup, validateSetup, SETUP_FIELDS, type SetupSection } from '../config/setup'
import { requirementsFor, requirementMet } from '../config/requirements'
import { createPilotProfile } from './profile'
import { applyProfileSection } from './onboarding'
import { setupSummary } from './setupView'

const profile = () => createPilotProfile('synthetic-a', 'Europe/Paris')
const field = <T,>(value: T) => ({ value, status: 'verified' as const })
const save = (section: SetupSection, change: (data: ReturnType<typeof emptySetup>['sections'][SetupSection]) => void) => {
  const setup = emptySetup(), data = structuredClone(setup.sections[section])
  change(data)
  return patchSetup(setup, { section, data, note: 'Source synthétique fournie pour test', expectedVersion: 0 })
}

describe('D : configuration préparatoire persistable, pas activation', () => {
  it('un profil ancien reste sans information inventée ; l’absence de matrice bloque les communications', () => {
    const p = profile(), before = JSON.stringify(p)
    const view = setupSummary(p, p, {}, p.defaultSettings)
    expect(view.recorded).toBe(false)
    expect(view.missing).toContain('Secteur d’activité : à vérifier.')
    expect(view.domains.every(d => d.wished === 'À préciser')).toBe(true)
    expect(JSON.stringify(p)).toBe(before)
    for (const cap of ['W02.confirmation', 'W02.reminder', 'W02.reschedule', 'W03', 'W04', 'smartfill'] as const) expect(requirementsFor(p, cap).find(r => r.label.startsWith('Responsabilité'))).toMatchObject({ status: 'unknown', valueOk: false })
  })
  it('un bloc enregistré n’écrit pas les autres et refuse le brouillon d’un autre appareil périmé', () => {
    const a = emptySetup(), data = structuredClone(a.sections.business)
    data.sector = { value: 'Esthétique synthétique', status: 'estimated' }
    const b = patchSetup(a, { section: 'business', data, note: 'Déclaration synthétique', expectedVersion: 0 })
    expect(b.version).toBe(1)
    expect(b.sections.business.sector.status).toBe('estimated')
    expect(b.sections.reputation).toEqual(a.sections.reputation)
    expect(() => patchSetup(b, { section: 'business', data: a.sections.business, note: '', expectedVersion: 0 })).toThrow(/autre écran/)
    expect(a.version).toBe(0)
  })
  it('reprendre un parcours accompagné ne valide aucune information métier', () => {
    const a = emptySetup()
    const b = patchSetup(a, { section: 'journey', data: { mode: 'assisted', step: 'prestations', visited: ['depart', 'prestations'] }, expectedVersion: 0 })
    expect(b.journey.step).toBe('prestations')
    expect(b.sections).toEqual(a.sections)
    expect(() => patchSetup(b, { section: 'journey', data: { mode: 'admin-global', step: 'prestations', visited: [] }, expectedVersion: 1 })).toThrow()
  })
  it('ni statut demo, ni propriété opérationnelle inventée, ni preuve sans contenu', () => {
    const a = emptySetup()
    expect(() => save('business', data => { data.sector = { value: '', status: 'verified' } })).toThrow()
    expect(() => save('business', data => { data.sector = { value: '   ', status: 'verified' } })).toThrow()
    expect(() => save('business', data => { data.sector = { value: 'exemple', status: 'demo' } })).toThrow()
    expect(() => patchSetup(a, { section: 'business', data: { ...a.sections.business, active: field(true) }, note: '', expectedVersion: 0 })).toThrow()
    expect(() => validateSetup({ ...a, live: true })).toThrow()
  })
  it('seule NOVIA vérifiée satisfait la garde de responsabilité ; estimation et tiers restent bloquants', () => {
    for (const [value, status, expected] of [['novia', 'verified', true], ['novia', 'estimated', false], ['external', 'verified', false], ['professional', 'verified', false], ['off', 'verified', false]] as const) {
      const p = profile()
      p.setup = emptySetup()
      p.setup.sections.responsibilities.booking = { value, status }
      const r = requirementsFor(p, 'W02.confirmation').find(r => r.label.startsWith('Responsabilité'))!
      expect(requirementMet(r, false), `${value}/${status}`).toBe(expected)
    }
  })
  it('les quatre agendas ont une seule autorité ; seuls les prérequis NOVIA ouvrent la réservation', () => {
    for (const authority of ['planity', 'external', 'paper', 'novia'] as const) {
      const p = applyProfileSection(profile(), 'schedule', { authority: field(authority), externalReminders: field(false) })
      expect(requirementsFor(p, 'booking_online')[0].valueOk).toBe(authority === 'novia')
    }
  })
  it('souhaiter les huit domaines ne change aucun réglage et ne rend pas les programmes futurs disponibles', () => {
    const p = profile(), settings = structuredClone(p.defaultSettings)
    p.setup = save('domains', data => { for (const spec of SETUP_FIELDS.domains) data[spec.key] = field('yes') })
    const s = setupSummary(p, p, {}, settings)
    expect(s.domains).toHaveLength(8)
    expect(s.domains.every(d => d.wished === 'Souhaité')).toBe(true)
    for (const id of ['reputation', 'referral', 'campaigns']) expect(s.domains.find(d => d.id === id)!.available).toBe('Non développé')
    expect(s.ceiling).toBe('READY_FOR_SHADOW')
    expect(settings).toEqual(p.defaultSettings)
    expect(s.capabilities.every(c => c.level !== 'READY_FOR_LIVE' && c.level !== 'READY_FOR_TEST')).toBe(true)
  })
  it('Reputation A/B/C : aucune fiche inventée, liens sûrs, métriques datées et sourcées', () => {
    for (const route of ['has', 'create', 'none']) expect(save('reputation', data => { data.route = field(route) }).sections.reputation.route.value).toBe(route)
    expect(() => save('reputation', data => { data.reviewCount = field(12) })).toThrow(/date et une provenance/)
    expect(() => save('reputation', data => { data.profileUrl = field('javascript:alert(1)') })).toThrow(/HTTPS/)
    expect(() => save('reputation', data => { data.requests = field('only_happy') })).toThrow()
    const s = save('reputation', data => { data.reviewCount = field(12); data.rating = field(4.5); data.referenceDate = field('2026-12-01'); data.referenceSource = field('Relevé synthétique manuel') })
    expect(s.sections.reputation.reviewCount.value).toBe(12)
  })
  it('les garde-fous déclaratifs ne permettent pas un programme sans prestation ou un marketing imposé', () => {
    expect(() => save('referral', data => { data.completedService = field(false) })).toThrow(/effectuée/)
    for (const key of ['humanApproval', 'marketingOptional', 'reviewIndependent']) expect(() => save('campaigns', data => { data[key] = field(false) })).toThrow()
    expect(save('campaigns', data => { data.contests = field(true); data.marketingOptional = field(true) }).sections.campaigns.contests.value).toBe(true)
  })
  it('la fréquence est propre à chaque prestation et les ressources restent conservées sans faux moteur', () => {
    const base = { description: '', price: 40, durationMin: 60, deposit: 0, category: 'pose', active: true, coverImageId: '', preparation: { typicalRenewalDays: 21, bookingLeadDays: 7, resources: 'Ressource synthétique', conditions: 'Conditions synthétiques' } }
    const p = applyProfileSection(profile(), 'services', { status: 'estimated', items: [{ ...base, id: 'a', name: 'A', returnRecommendedAfterDays: 21 }, { ...base, id: 'b', name: 'B', returnRecommendedAfterDays: 35 }] })
    expect(p.services.items.map(s => s.returnRecommendedAfterDays)).toEqual([21, 35])
    expect(p.services.items[0].preparation).toEqual(base.preparation)
    expect(p.services.status).toBe('estimated')
  })
})
