/** Composition commerciale isolée : mêmes moteur, règles et fixtures que la démo,
 * sans persistance et sans mutation de la démonstration historique. */
import { createNovia, type IntentResult } from '../../domain/intents'
import { createEngine } from '../../engine/engine'
import { createMemoryStore } from '../../engine/store'
import { createMockProviders } from '../../providers/mock'
import { createFixedClock } from '../../providers/clock'
import { addDays, parseWall } from '../../core/time'
import { mayInitiateOutbound } from '../../core/optout'
import { createDemoControls } from '../controls'
import { createSeed } from '../seed'
import { demoProfile } from '../config/profile'
import { demoScenario } from '../config/scenario'

export type SalesAction = 'propose' | 'takeover' | 'release' | 'recover' | 'absence' | 'smartfill' | 'stop' | 'checkStop' | 'service' | 'booking' | 'voice'
const unwrap = <T,>(r: IntentResult<T>): T => {
  if (!r.ok) throw new Error(r.error)
  return r.value
}

export function createSalesSession() {
  // Une remise à zéro reconstruit aussi les compteurs d'événements et les providers.
  const compose = () => {
    const clock = createFixedClock(parseWall(demoScenario.referenceDate, demoProfile.identity.timezone.value))
    const store = createMemoryStore(createSeed(clock.now()))
    const engine = createEngine({ store, profile: demoProfile, providers: createMockProviders(clock), execution: 'simulated' })
    return createNovia(engine, { demo: createDemoControls(() => store.replace(createSeed(clock.now()))) })
  }
  let novia = compose()
  const initial = novia.snapshot()
  const beforeRevenue = novia.pro.revenueAttribution().totals
  let completed: SalesAction[] = []
  let results: { recoveredId?: string; absenceId?: string; requestedId?: string; stopCheck?: { before: number; after: number }; serviceKind?: string } = {}
  let view = { state: novia.snapshot(), completed, results }
  const listeners = new Set<() => void>()
  const notify = () => {
    view = { state: novia.snapshot(), completed, results }
    listeners.forEach(l => l())
  }
  let unsubscribe = novia.subscribe(notify)
  let inFlight: Promise<void> | undefined
  let active: SalesAction | undefined

  const requireDone = (...actions: SalesAction[]) => {
    if (actions.some(a => !completed.includes(a))) throw new Error('Terminez d’abord les actions précédentes de cette scène.')
  }
  const reserveOnRequest = async () => {
    const c = novia.snapshot().customers.find(c => c.id === 'c13')!
    for (let day = 1; day < 21; day++) {
      const start = novia.client.availableSlots(addDays(novia.now(), day, novia.timeZone), 'semi-permanent')[0]
      if (!start) continue
      return unwrap(await novia.client.book({ serviceId: 'semi-permanent', start, contact: { firstName: c.firstName, lastName: c.lastName, phone: c.phone, email: c.email }, source: 'site', origin: 'site' }))
    }
    throw new Error('Aucun créneau fictif disponible.')
  }
  const perform = async (action: SalesAction) => {
    switch (action) {
      case 'propose':
        await novia.demo!.advanceRecovery('run-seed-w03-c11')
        break
      case 'takeover':
        requireDone('propose')
        unwrap(await novia.pro.takeOverConversation('c11'))
        break
      case 'release':
        requireDone('takeover')
        unwrap(await novia.pro.letNoviaHandle('c11'))
        break
      case 'recover': {
        requireDone('release')
        const a = await novia.demo!.clientRebooks('run-seed-w03-c11')
        if (!a) throw new Error('La cliente fictive n’a pas réservé.')
        results = { ...results, recoveredId: a.id }
        break
      }
      case 'absence': {
        requireDone('smartfill')
        const a = novia.pro.cockpit(novia.now()).toConfirm.find(a => a.customerId === 'c01')
        if (!a) throw new Error('Absence fictive indisponible : recommencez le parcours.')
        unwrap(await novia.pro.declareAbsence(a.id))
        const run = novia.snapshot().runs.find(r => r.appointmentId === a.id && r.state === 'active')!
        await novia.demo!.advanceRecovery(run.id)
        const reserved = await novia.demo!.clientRebooks(run.id)
        if (!reserved) throw new Error('Aucun nouveau rendez-vous fictif.')
        results = { ...results, absenceId: reserved.id }
        break
      }
      case 'smartfill':
        if (!unwrap(await novia.pro.launchSmartFill('o-sf-slot'))) throw new Error('Aucune cliente fictive ne prend ce créneau.')
        break
      case 'stop':
        // Vrai événement entrant consommé par receiveInbound, pas de patch optOut.
        unwrap(await novia.demo!.simulateClientMessage('conv-c13', 'STOP'))
        break
      case 'checkStop': {
        requireDone('stop')
        const count = () => novia.snapshot().messages.filter(m => m.customerId === 'c13').length
        const before = count()
        await novia.demo!.advanceRecovery('run-seed-w04-c13')
        // Reprise humaine puis retour : le moteur relit l'opposition avant de reprendre.
        unwrap(await novia.pro.takeOverConversation('c13'))
        unwrap(await novia.pro.letNoviaHandle('c13'))
        await novia.demo!.advanceRecovery('run-seed-w04-c13')
        results = { ...results, stopCheck: { before, after: count() } }
        break
      }
      case 'service': {
        requireDone('checkStop')
        const r = unwrap(await novia.demo!.simulateClientMessage('conv-c13', 'Combien coûte un remplissage ?'))
        results = { ...results, serviceKind: r.kind }
        break
      }
      case 'booking':
        requireDone('service')
        results = { ...results, requestedId: (await reserveOnRequest()).id }
        break
      case 'voice':
        unwrap(await novia.demo!.simulateIncomingCall())
        break
    }
  }

  return {
    get novia() { return novia },
    initial,
    beforeRevenue,
    snapshot: () => view,
    subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l) } },
    canInitiate: () => mayInitiateOutbound(novia.snapshot().customers.find(c => c.id === 'c13')!),
    execute(action: SalesAction): Promise<void> {
      if (completed.includes(action)) return Promise.resolve()
      if (inFlight) return active === action ? inFlight : Promise.reject(new Error('Une action est déjà en cours.'))
      active = action
      inFlight = perform(action).then(() => { completed = [...completed, action]; notify() }).finally(() => { inFlight = undefined; active = undefined })
      return inFlight
    },
    reset() {
      if (inFlight) throw new Error('Attendez la fin de l’action en cours.')
      unsubscribe()
      novia = compose()
      completed = []
      results = {}
      unsubscribe = novia.subscribe(notify)
      notify()
    },
    dispose() { unsubscribe(); listeners.clear() },
  }
}

export type SalesSession = ReturnType<typeof createSalesSession>
