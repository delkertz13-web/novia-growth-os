/** Plafond commun des sollicitations locales. W02 reste transactionnel. */
import { requirementMet, requirementsFor } from '../config/requirements'
import type { BusinessProfile } from '../config/profile'
import { mayInitiateOutbound } from '../core/optout'
import type { NoviaState } from './model'

export type MarketingFlow = 'W01' | 'W03' | 'W04' | 'W12'

export function marketingBlock(s: NoviaState, profile: BusinessProfile, customerId: string, flow: MarketingFlow, now: Date, simulated: boolean, exceptMessageId?: string, runId?: string): string | undefined {
  const c=s.customers.find(x=>x.id===customerId)
  if(!c || c.anonymizedAt || !c.phone || !s.settings.channels.sms) return 'Contact ou canal SMS indisponible.'
  if(!mayInitiateOutbound(c)) return 'Accord marketing, opposition ou reprise humaine à vérifier.'
  const consent=[...c.consents].reverse().find(x=>['sms','all'].includes(x.channel)&&x.purpose==='marketing')
  if(consent?.state!=='granted'||!consent.proofRef?.trim()) return 'Dernier accord SMS marketing explicite avec preuve requis.'
  if(!requirementsFor(profile,flow==='W12'?'smartfill':flow).every(r=>requirementMet(r,simulated))) return 'Responsabilité, règles ou modèle approuvé à vérifier.'
  const competing=s.runs.filter(r=>r.customerId===customerId&&r.id!==runId&&r.state==='active'&&['W01','W03','W04'].includes(r.workflow))
  if(flow==='W01'&&competing.some(r=>['W03','W04'].includes(r.workflow))) return 'La récupération prioritaire est en cours.'
  if(flow==='W12'&&competing.length) return 'Un suivi prioritaire est en cours.'
  const self=runId?s.runs.find(r=>r.id===runId):undefined
  if((flow==='W03'||flow==='W04')&&competing.some(r=>['W03','W04'].includes(r.workflow)&&(!self||r.startedAt<self.startedAt||r.startedAt===self.startedAt&&r.id<self.id))) return 'Une récupération plus ancienne est en cours pour cette cliente.'
  const since=now.getTime()-24*3600000
  if(s.messages.some(m=>m.id!==exceptMessageId&&m.customerId===customerId&&/^W0[134]/.test(m.purpose)&&new Date(m.at).getTime()>since&&new Date(m.at).getTime()<=now.getTime()&&m.status!=='blocked'&&m.status!=='failed')) return 'Plafond partagé : une sollicitation marketing SMS sur 24 heures.'
  return undefined
}
