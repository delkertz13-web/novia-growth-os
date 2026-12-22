/**
 * Données personnelles d'une cliente : EXPORT (droit d'accès / portabilité) et
 * ANONYMISATION (droit à l'effacement). Fonctions pures sur l'état NOVIA, d'une seule
 * entreprise : la persistance (et la purge des tables hors de l'état chargé) est faite
 * par le serveur, dans la transaction de cette entreprise.
 *
 * Effacé : nom, téléphone, e-mail, références externes, contenu des messages et des
 * appels, liste d'attente. Conservé (minimum légal et comptable) : les RDV et leur
 * montant (sans identité), les preuves de paiement déclarées, le REGISTRE DE
 * CONSENTEMENT (preuve d'une opposition ou d'un accord, sans coordonnées), le journal
 * d'audit (identifiants techniques, sans contenu).
 */
import type { NoviaState } from './model'
import type { Customer } from '../core/types'
import { prospectsOf } from '../core/prospects'

export const ERASED = '[contenu supprimé]'

export interface CustomerExport {
  prospects: ReturnType<typeof prospectsOf>
  exportedAt: string
  businessId: string
  customer: Omit<Customer, 'consents'>
  consents: Customer['consents']
  appointments: NoviaState['appointments']
  conversations: NoviaState['conversations']
  automaticMessages: NoviaState['messages']
  sequences: NoviaState['runs']
  opportunities: NoviaState['opportunities']
  calls: NoviaState['calls']
}

export function exportCustomer(state: NoviaState, customerId: string, at: Date): CustomerExport | undefined {
  const c = state.customers.find((x) => x.id === customerId)
  if (!c) return undefined
  const { consents, ...customer } = c
  return {
    exportedAt: at.toISOString(),
    prospects: prospectsOf(state).filter(p => p.customerId === customerId),
    businessId: state.businessId,
    customer,
    consents,
    appointments: state.appointments.filter((a) => a.customerId === customerId),
    conversations: state.conversations.filter((x) => x.customerId === customerId),
    automaticMessages: state.messages.filter((m) => m.customerId === customerId),
    sequences: state.runs.filter((r) => r.customerId === customerId),
    opportunities: state.opportunities.filter(o=>o.smartFillControl?.proposals.some(p=>p.customerId===customerId)||state.appointments.some(a=>a.customerId===customerId&&(a.id===o.sourceAppointmentId||a.id===o.resultAppointmentId))),
    calls: state.calls.filter((x) => x.customerId === customerId),
  }
}

export function anonymizeCustomer(state: NoviaState, customerId: string, at: Date): NoviaState {
  const c = state.customers.find((x) => x.id === customerId)
  if (!c) throw new Error('Cliente introuvable')
  if (c.anonymizedAt) return state
  const iso = at.toISOString()
  return {
    ...state,
    prospects: prospectsOf(state).map(p => p.customerId !== customerId ? p : { ...p, anonymizedAt: iso, sourceRef: ERASED, question: ERASED, constraints: ERASED, missing: [], externalBookingRef: undefined, captures: p.captures.map(c => ({ ...c, fingerprint: ERASED })), history: p.history.map(h => ({ ...h, reason: ERASED })), ...(p.proposal ? { proposal: { ...p.proposal, reference: ERASED } } : {}), ...(p.followUp ? { followUp: { ...p.followUp, status: 'stopped' as const, reason: ERASED } } : {}) }),
    customers: state.customers.map((x) =>
      x.id !== customerId
        ? x
        : {
            ...x,
            firstName: 'Cliente',
            lastName: 'anonymisée',
            phone: '',
            email: '',
            externalRefs: [],
            referrerId: undefined,
            humanTakeover: false,
            anonymizedAt: iso,
            // l'opposition reste prouvée, la preuve textuelle (qui peut citer un message) est effacée
            consents: x.consents.map((k) => (k.proofRef ? { ...k, proofRef: ERASED } : k)),
          },
    ),
    appointments:state.appointments.map(a=>a.customerId===customerId?{...a,externalRefs:[]}:a),
    // plus personne à contacter : les séquences s'arrêtent
    runs: state.runs.map((r) =>
      r.customerId !== customerId ? r : {
        ...r,
        ...((r.state === 'active' || r.state === 'paused') ? { state:'stopped' as const,step:'done' as const,endedAt:iso,outcome:'stopped' } : {}),
        actions:[...r.actions.map(a=>({...a,label:ERASED})),{at:iso,kind:'stop' as const,label:'Données de la cliente effacées : NOVIA s’arrête.'}],
        ...(r.recoveryControl?{recoveryControl:{...r.recoveryControl,reason:ERASED}}:{}),
      },
    ),
    opportunities:state.opportunities.map(o=>{
      if(!o.smartFillControl?.proposals.some(p=>p.customerId===customerId))return o
      const sf=o.smartFillControl, proposals=sf.proposals.map(p=>p.customerId===customerId?{...p,status:'closed' as const,reason:ERASED}:p)
      const noOpen=proposals.every(p=>p.status!=='waiting'&&p.status!=='selected')
      return {...o,smartFillControl:{...sf,version:sf.version+1,proposals,agendaReference:ERASED,bookingReference:sf.bookingReference?ERASED:undefined,history:sf.history.map(h=>({...h,reason:ERASED})),...(noOpen&&o.status==='open'?{stage:'closed' as const}:{})},...(noOpen&&o.status==='open'?{status:'lost' as const}:{})}
    }),
    conversations: state.conversations.map((x) => (x.customerId === customerId ? { ...x, messages: x.messages.map((m) => ({ ...m, body: ERASED })), needsHumanReason: undefined } : x)),
    messages: state.messages.map((m) => (m.customerId === customerId ? { ...m, to: 'Cliente anonymisée', body: ERASED } : m)),
    calls: state.calls.map((x) => (x.customerId === customerId ? { ...x, callerName: 'Cliente anonymisée', phone: '', summary: ERASED, transcript: [] } : x)),
    waitlist: state.waitlist.filter((w) => w.customerId !== customerId),
  }
}
