import { describe, expect, it } from 'vitest'
import { createScheduler } from '../infra/scheduler'

describe('P3.5 : ordonnanceur observable', () => {
  it('timer et CRON simultanés attendent le même passage', async () => {
    let release!: () => void
    const gate = new Promise<void>((resolve) => { release = resolve })
    let jobs = 0
    let outboxes = 0
    const logs: Record<string, unknown>[] = []
    const tick = createScheduler({
      async runDueJobs() { jobs++; await gate; return 2 },
      async flushAllOutboxes() { outboxes++; return 1 },
    }, (line) => logs.push(line))
    const timer = tick()
    const cron = tick()
    expect(cron).toBe(timer)
    expect(outboxes).toBe(0)
    release()
    await Promise.all([timer, cron])
    expect(jobs).toBe(1)
    expect(outboxes).toBe(1)
    expect(logs).toEqual([expect.objectContaining({ status: 'ok', jobs: 2, outboxes: 1 })])
  })

  it('panne propagée aux appelants sans secret dans les logs ; reprise au passage suivant', async () => {
    let unavailable = true
    const logs: Record<string, unknown>[] = []
    const tick = createScheduler({
      async runDueJobs() { if (unavailable) throw new Error('Donnée privée de test'); return 0 },
      async flushAllOutboxes() { return 0 },
    }, (line) => logs.push(line))
    const first = tick()
    const concurrent = tick()
    await expect(first).rejects.toThrow()
    await expect(concurrent).rejects.toThrow()
    expect(JSON.stringify(logs)).not.toContain('Donnée privée')
    expect(logs[0].status).toBe('failed')
    unavailable = false
    await expect(tick()).resolves.toBeUndefined()
    expect(logs[1].status).toBe('ok')
  })
})
