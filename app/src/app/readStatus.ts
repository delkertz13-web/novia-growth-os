/** État de lecture de l'interface uniquement : ne certifie jamais la fraîcheur d'un agenda externe. */
export interface ReadStatus {
  phase: 'loading' | 'ready' | 'refreshing' | 'error'
  lastCheckedAt?: string
  error?: string
}

export function createReadStatus(initial: ReadStatus) {
  let state = initial
  let pending: Promise<void> | undefined
  const listeners = new Set<() => void>()
  const publish = (next: ReadStatus) => { state = next; listeners.forEach(l => l()) }
  return {
    get: () => state,
    subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l) } },
    ready(at: string) { publish({ phase: 'ready', lastCheckedAt: at }) },
    refresh(work: () => Promise<void>, now: () => string): Promise<void> {
      if (pending) return pending
      publish({ ...state, phase: state.lastCheckedAt ? 'refreshing' : 'loading', error: undefined })
      pending = Promise.resolve().then(work).then(() => {
        publish({ phase: 'ready', lastCheckedAt: now() })
      }).catch(e => {
        publish({ ...state, phase: 'error', error: e instanceof Error ? e.message : 'Lecture impossible.' })
        throw e
      }).finally(() => { pending = undefined })
      return pending
    },
  }
}
