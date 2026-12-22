/** E2 : décisions locales W12 et contrôle humain W03/W04 dans la transaction existante. */
import { requirementMet, requirementsFor } from '../config/requirements'
import { serviceOf } from '../config/profile'
import { isSlotFree } from '../core/availability'
import { prospectSlots } from '../core/prospects'
import { smartFillFunnel } from '../core/smartfill'
import { weekday, minutesOfDay } from '../core/time'
import { declineRecovery, resumeAfterRecheck } from '../core/workflows'
import type { Customer, Opportunity, WorkflowRun } from '../core/types'
import type { InputOf } from './events'
import { EngineError, createBooking, type Tx } from './orchestration'
import { marketingBlock } from './cadence'

function need(v: unknown, why: string): asserts v { if (!v) throw new EngineError(why) }
const actor = (tx: Tx) => tx.input.actorRef ?? tx.input.source
const live = (o: Opportunity) => { need(o.kind === 'smartfill' && o.status === 'open' && o.slotStart && o.slotDurationMin, 'Créneau SmartFill indisponible.'); return o }
const current = (tx: Tx, id: string, version: number) => {
  const o = tx.state.opportunities.find(x=>x.id===id)
  need(o, 'Opportunité introuvable.')
  live(o!)
  need((o!.smartFillControl?.version ?? 0) === version, 'Cette proposition a changé. Rechargez avant de continuer.')
  return o!
}
const update = (tx: Tx, o: Opportunity, action: string, reason: string, patch: Partial<NonNullable<Opportunity['smartFillControl']>>, status?: Opportunity['status']) => {
  need(reason.trim(), 'Justification requise.')
  const old = o.smartFillControl!
  const next: Opportunity = { ...o, ...(status ? {status} : {}), smartFillControl: { ...old, ...patch, version: old.version+1, history: [...old.history, {at:tx.at,actor:actor(tx),action,reason:reason.trim()}] } }
  tx.update(s=>({...s,opportunities:s.opportunities.map(x=>x.id===o.id?next:x)}))
  tx.journal('decision', `SmartFill : ${action}.`, {appointmentId:o.sourceAppointmentId})
  return next
}

const agenda = (tx: Tx, o: Opportunity, serviceId: string, checked: boolean, reference: string) => {
  const authority=tx.profile.schedule.authority
  need(requirementMet({label:'Agenda',status:authority.status},tx.simulated),'Agenda de référence à vérifier.')
  const service=serviceOf(tx.profile,serviceId)
  need(service && service.active && tx.profile.services.status==='verified' || service && service.active && tx.simulated && tx.profile.services.status==='demo','Prestation, durée et prix à vérifier.')
  need(service!.durationMin <= o.slotDurationMin!,'La prestation dépasse le créneau.')
  const start=new Date(o.slotStart!)
  need(start>tx.now,'Le créneau est passé.')
  need(isSlotFree(start,service!.durationMin,tx.state.appointments),'Ce créneau est déjà occupé.')
  if(authority.value==='novia') need(prospectSlots(tx.state,tx.profile,serviceId,start,tx.now,tx.simulated).some(x=>x.toISOString()===o.slotStart),'Disponibilité NOVIA ou paramètres à revérifier.')
  else need(checked && reference.trim(),'Contrôle humain et référence de l’agenda externe requis ; disponibilité non connue en temps réel.')
  return service!
}

/** Proposition éligible : attente exprimée pour cette prestation et ce moment, sans RDV actif. */
export function growthCandidates(tx: Tx, o: Opportunity, serviceId: string): Customer[] {
  if (!o.slotStart) return []
  const funnel=smartFillFunnel({slotStart:new Date(o.slotStart),slotDurationMin:o.slotDurationMin??0,customers:tx.state.customers,appointments:tx.state.appointments,waitlist:tx.state.waitlist,services:tx.profile.services.items,now:tx.now})
  const day=weekday(new Date(o.slotStart),tx.tz), hour=minutesOfDay(new Date(o.slotStart),tx.tz)
  const moment=hour<12*60?'matin':hour<17*60?'apres-midi':'soir'
  const compatible=(c:Customer)=>tx.state.waitlist.some(w=>w.customerId===c.id && w.serviceId===serviceId && (!w.days.length||w.days.includes(day)) && (!w.periods.length||w.periods.includes(moment)))
  return funnel.contactable.filter(c=>compatible(c) && !marketingBlock(tx.state,tx.profile,c.id,'W12',tx.now,tx.simulated)).sort((a,b)=>a.createdAt.localeCompare(b.createdAt)||a.id.localeCompare(b.id))
}

export function prepareSmartFill(tx:Tx,e:InputOf<'SmartFillPrepared'>){
  const o=current(tx,e.opportunityId,e.expectedVersion)
  need(!o.smartFillControl,'Une sélection existe déjà pour ce créneau.')
  need(tx.state.settings.automations.smartFill,'SmartFill est désactivé.')
  need(requirementsFor(tx.profile,'smartfill').every(r=>requirementMet(r,tx.simulated)),'Responsabilité ou règles SmartFill à vérifier.')
  agenda(tx,o,e.serviceId,e.agendaChecked,e.agendaReference)
  const expiry=new Date(e.expiresAt)
  need(expiry>tx.now && expiry<new Date(o.slotStart!),'Échéance future requise avant le créneau.')
  need(e.customerIds.length>0 && e.customerIds.length<=tx.profile.smartFill.value.maxContacts,'Nombre de candidates supérieur au plafond vérifié.')
  const eligible=new Set(growthCandidates(tx,o,e.serviceId).map(c=>c.id))
  need(new Set(e.customerIds).size===e.customerIds.length && e.customerIds.every(id=>eligible.has(id)),'Une candidate n’est plus éligible : revérifiez la liste d’attente, les accords et les autres suivis.')
  const next:Opportunity={...o,smartFillControl:{version:1,stage:'selected',serviceId:e.serviceId,expiresAt:expiry.toISOString(),agendaReference:e.agendaReference.trim(),checkedAt:tx.at,proposals:e.customerIds.map(customerId=>({customerId,status:'selected',reason:'Sélection locale ; aucune personne contactée.'})),history:[{at:tx.at,actor:actor(tx),action:'Sélection validée',reason:e.reason.trim()}]}}
  need(e.reason.trim(),'Justification requise.')
  tx.update(s=>({...s,opportunities:s.opportunities.map(x=>x.id===o.id?next:x)}))
  return next
}

export function activateSmartFill(tx:Tx,e:InputOf<'SmartFillActivated'>){
  const o=current(tx,e.opportunityId,e.expectedVersion), sf=o.smartFillControl
  need(sf?.stage==='selected','Sélection à valider requise.')
  need(new Date(sf.expiresAt)>tx.now,'La proposition a expiré.')
  need(requirementsFor(tx.profile,'smartfill').every(r=>requirementMet(r,tx.simulated)),'Responsabilité SmartFill non vérifiée.')
  agenda(tx,o,sf.serviceId,!!sf.agendaReference,sf.agendaReference)
  const valid=new Set(growthCandidates(tx,o,sf.serviceId).map(c=>c.id))
  need(sf.proposals.some(p=>p.status==='selected')&&sf.proposals.filter(p=>p.status==='selected').every(p=>valid.has(p.customerId)),'Une candidate n’est plus éligible ; recommencez avec une nouvelle opportunité.')
  return update(tx,o,'Propositions en attente locale, aucun message décidé',e.reason,{stage:'waiting',proposals:sf.proposals.map(p=>p.status==='selected'?{...p,status:'waiting',reason:'En attente d’une acceptation déclarée ; aucun contact attesté.'}:p)})
}

export function acceptSmartFill(tx:Tx,e:InputOf<'SmartFillAccepted'>){
  const o=current(tx,e.opportunityId,e.expectedVersion),sf=o.smartFillControl
  need(sf?.stage==='waiting' && sf.proposals.some(p=>p.customerId===e.customerId && p.status==='waiting'),'Aucune proposition ouverte pour cette candidate.')
  need(new Date(sf.expiresAt)>tx.now,'La proposition a expiré.')
  need(requirementsFor(tx.profile,'smartfill').every(r=>requirementMet(r,tx.simulated)),'Responsabilité SmartFill non vérifiée.')
  const service=agenda(tx,o,sf.serviceId,e.agendaChecked,e.agendaReference)
  const external=tx.profile.schedule.authority.value!=='novia'
  need(!external||e.bookingReference.trim(),'Référence de réservation dans l’agenda faisant foi requise ; une acceptation ne suffit pas.')
  need(!external||!tx.state.appointments.some(a=>a.externalRefs?.some(r=>r.provider===tx.profile.schedule.authority.value&&r.id===e.bookingReference.trim())),'Cette réservation externe est déjà rattachée.')
  need(growthCandidates(tx,o,sf.serviceId).some(c=>c.id===e.customerId),'La candidate n’est plus éligible.')
  const customer=tx.customer(e.customerId)!
  const appointment=createBooking(tx,{...tx.input,type:'BookingCreated',serviceId:service.id,start:o.slotStart!,customerId:customer.id,leadSource:customer.source,origin:'smartfill',opportunityId:o.id})
  if(external)tx.update(s=>({...s,appointments:s.appointments.map(a=>a.id===appointment.id?{...a,externalRefs:[...(a.externalRefs??[]),{provider:tx.profile.schedule.authority.value,id:e.bookingReference.trim()}]}:a)}))
  const booked=tx.state.opportunities.find(x=>x.id===o.id)!
  update(tx,booked,'Acceptation déclarée et réservation unique',e.reason,{stage:'won',checkedAt:tx.at,agendaReference:e.agendaReference.trim()||sf.agendaReference,bookingReference:e.bookingReference.trim()||undefined,proposals:sf.proposals.map(p=>p.customerId===e.customerId?{...p,status:'accepted',reason:e.reason}:{...p,status:'closed',reason:'Créneau obtenu par une autre candidate ; aucune sollicitation attestée.'})},'won')
  return tx.appointment(appointment.id)!
}

export function declineSmartFill(tx:Tx,e:InputOf<'SmartFillDeclined'>){
  const o=current(tx,e.opportunityId,e.expectedVersion),sf=o.smartFillControl
  need(sf?.stage==='waiting' && sf.proposals.some(p=>p.customerId===e.customerId && p.status==='waiting'),'Proposition en attente introuvable.')
  const proposals=sf.proposals.map(p=>p.customerId===e.customerId?{...p,status:'closed' as const,reason:e.reason}:p)
  const closed=proposals.every(p=>p.status==='closed')
  return update(tx,o,'Refus déclaré',e.reason,{proposals,...(closed?{stage:'closed' as const}:{})},closed?'lost':undefined)
}

export function expireSmartFill(tx:Tx,id:string){
  const o=tx.state.opportunities.find(x=>x.id===id),sf=o?.smartFillControl
  if(!o || o.status!=='open' || !sf || !['selected','waiting'].includes(sf.stage) || new Date(sf.expiresAt)>tx.now)return
  return update(tx,o,'Expiration sans réservation','Échéance atteinte ; aucune réponse ou réservation attestée.',{stage:'expired',proposals:sf.proposals.map(p=>p.status==='accepted'?p:{...p,status:'expired',reason:'Échéance atteinte.'})},'lost')
}

export function controlRecovery(tx:Tx,e:InputOf<'RecoveryControlled'>){
  const run=tx.state.runs.find(r=>r.id===e.runId)
  need(run && ['W03','W04'].includes(run.workflow),'Suivi Recovery introuvable.')
  const source=run!.appointmentId?tx.appointment(run!.appointmentId):undefined
  need(source,'Rendez-vous source introuvable.')
  const customer=tx.customer(run!.customerId)!
  let next:WorkflowRun
  if(e.action==='pause'){
    need(run!.state==='active','Seul un suivi actif peut être suspendu.')
    next={...run!,state:'paused',recoveryControl:{held:true,actor:actor(tx),at:tx.at,reason:e.reason},actions:[...run!.actions,{at:tx.at,kind:'blocked',label:'Pause humaine explicite : '+e.reason}]}
  }else if(e.action==='resume'){
    need(run!.state==='paused' && run!.recoveryControl?.held,'Reprise humaine explicite requise.')
    need(!customer.humanTakeover,'La professionnelle a encore la main sur cette conversation.')
    need(requirementsFor(tx.profile,run!.workflow as 'W03'|'W04').every(r=>requirementMet(r,tx.simulated)),'Responsabilité ou règles Recovery à vérifier.')
    next=resumeAfterRecheck(run!,{customer,appointments:tx.state.appointments,runs:tx.state.runs,now:tx.now,rules:tx.rules(),timeZone:tx.tz,sourceAppointment:source})
    need(next.state==='active','La situation ne permet plus de reprendre le suivi.')
    next={...next,recoveryControl:{held:false,actor:actor(tx),at:tx.at,reason:e.reason},actions:[...next.actions,{at:tx.at,kind:'info',label:'Reprise humaine explicite : '+e.reason}]}
  }else{
    need(['active','paused'].includes(run!.state),'Suivi déjà terminé.')
    next={...declineRecovery(run!,tx.now),recoveryControl:{held:false,actor:actor(tx),at:tx.at,reason:e.reason}}
  }
  need(e.reason.trim(),'Justification requise.')
  tx.update(s=>({...s,runs:s.runs.map(r=>r.id===run!.id?next:r),opportunities:e.action==='decline'?s.opportunities.map(o=>o.kind!=='smartfill'&&o.sourceAppointmentId===source!.id&&o.status==='open'?{...o,status:'lost'}:o):s.opportunities}))
  tx.journal('decision',`Recovery ${run!.workflow} : ${e.action}, ${e.reason}.`,{customerId:customer.id,appointmentId:source!.id})
  return next
}
