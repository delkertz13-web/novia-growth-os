import { describe, expect, it } from 'vitest'
import { createReadStatus } from './readStatus'

describe('Lecture du cockpit, distincte de la fraîcheur de la source', () => {
  it('conserve les données précédentes pendant la lecture et mutualise les appels concurrents', async () => {
    const status = createReadStatus({ phase: 'ready', lastCheckedAt: '2026-12-01T10:00:00Z' })
    let finish!: () => void
    let calls = 0
    const seen: string[] = []
    const unsubscribe = status.subscribe(() => seen.push(status.get().phase))
    const work = () => { calls++; return new Promise<void>(resolve => { finish = resolve }) }
    const first = status.refresh(work, () => '2026-12-01T10:05:00Z')
    const second = status.refresh(work, () => 'ignored')
    expect(second).toBe(first)
    expect(status.get()).toEqual({ phase: 'refreshing', lastCheckedAt: '2026-12-01T10:00:00Z', error: undefined })
    await Promise.resolve()
    expect(calls).toBe(1)
    finish()
    await first
    expect(status.get()).toEqual({ phase: 'ready', lastCheckedAt: '2026-12-01T10:05:00Z' })
    expect(seen).toEqual(['refreshing', 'ready'])
    unsubscribe()
  })

  it('ne rajeunit pas une lecture échouée et permet une nouvelle tentative réelle', async () => {
    const status = createReadStatus({ phase: 'ready', lastCheckedAt: 'ancien contrôle NOVIA' })
    await expect(status.refresh(async () => { throw new Error('Connexion interrompue') }, () => 'faux succès')).rejects.toThrow('Connexion interrompue')
    expect(status.get()).toEqual({ phase: 'error', lastCheckedAt: 'ancien contrôle NOVIA', error: 'Connexion interrompue' })
    await status.refresh(async () => {}, () => 'nouveau contrôle NOVIA')
    expect(status.get()).toEqual({ phase: 'ready', lastCheckedAt: 'nouveau contrôle NOVIA' })
  })

  it('montre le premier chargement sans inventer une heure de vérification', async () => {
    const status = createReadStatus({ phase: 'loading' })
    const read = status.refresh(async () => { throw new Error('Indisponible') }, () => 'jamais')
    expect(status.get().phase).toBe('loading')
    await expect(read).rejects.toThrow('Indisponible')
    expect(status.get().lastCheckedAt).toBeUndefined()
  })
})
