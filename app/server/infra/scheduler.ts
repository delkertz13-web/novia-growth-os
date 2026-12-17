/** Timer et CRON partagent le même passage ; un échec reste visible pour l'appelant. */
export function createScheduler(
  app: { runDueJobs(): Promise<number>; flushAllOutboxes(): Promise<number> },
  log: (line: Record<string, unknown>) => void,
) {
  let pending: Promise<void> | undefined
  return function tick(): Promise<void> {
    if (pending) return pending
    const started = Date.now()
    pending = (async () => {
      try {
        const jobs = await app.runDueJobs()
        const outboxes = await app.flushAllOutboxes()
        log({ level: 'info', msg: 'scheduler', status: 'ok', jobs, outboxes, ms: Date.now() - started })
      } catch (error) {
        // Aucun message d'exception : il pourrait contenir une URL DB ou une donnée.
        log({ level: 'error', msg: 'scheduler', status: 'failed', ms: Date.now() - started })
        throw error
      } finally {
        pending = undefined
      }
    })()
    return pending
  }
}
