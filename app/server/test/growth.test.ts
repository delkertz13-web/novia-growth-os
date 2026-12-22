/** E2 : parcours local et garde-fous sur PostgreSQL réel, sans transport externe. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { contact, pro, setup, T0 } from './fixtures'
import { hasPg } from './pg'
import { createNoviaApp } from '../application/novia'

const B='salon-a', H=3600000, slot=new Date(T0.getTime()+50*H).toISOString()
type T=Awaited<ReturnType<typeof setup>>

describe.skipIf(!hasPg())('E2 : récupération et SmartFill persistants',()=>{
  let t:T
  beforeEach(async()=>{t=await setup()})
  afterEach(async()=>{if(t)await t.close()})
  const command=async(t:T,body:Parameters<T['app']['command']>[2])=>{
    const r=(await t.app.command(B,pro,body)).value
    expect(r.ok).toBe(true)
    return r.ok?r.value:undefined
  }
  const rejected=async(t:T,body:Parameters<T['app']['command']>[2])=>expect((await t.app.command(B,pro,body)).value.ok).toBe(false)
  const state=async(t:T)=>(await t.app.snapshot(B)).state
  async function source(t:T){
    const a=await command(t,{type:'BookingCreated',serviceId:'pose',start:slot,contact:contact(1),leadSource:'manual',origin:'pro',marketingConsent:{granted:true,proofRef:'Case synthétique explicite'}}) as {id:string;customerId:string}
    await command(t,{type:'BookingCancelled',appointmentId:a.id,statusSource:'cockpit'})
    return a
  }
  async function candidate(t:T,n:number){
    const p=await command(t,{type:'ProspectCaptured',requestKey:`e2-c${n}`,contact:contact(n),leadSource:'phone',channel:'phone',sourceRef:`Appel synthétique ${n}`,serviceId:'pose',question:'Créneau souhaité',constraints:'',missing:[],reason:'Saisie de test explicite'}) as {customerId:string}
    await command(t,{type:'ConsentChanged',customerId:p.customerId,change:{channel:'sms',purpose:'marketing',state:'granted',source:'pro_declared',proofRef:`Accord synthétique ${n}`}})
    await command(t,{type:'WaitlistJoined',customerId:p.customerId,serviceId:'pose',days:[],periods:[]})
    return p.customerId
  }
  async function selection(t:T,ids:string[]){
    const o=(await state(t)).opportunities.find(o=>o.kind==='smartfill'&&o.status==='open')!
    expect(o).toBeDefined()
    await command(t,{type:'SmartFillPrepared',opportunityId:o.id,expectedVersion:0,serviceId:'pose',customerIds:ids,expiresAt:new Date(T0.getTime()+24*H).toISOString(),agendaChecked:true,agendaReference:'Agenda externe synthétique vérifié',reason:'Sélection humaine synthétique'})
    return o.id
  }

  it('sélection multi-candidates → attente → une seule réservation, versions et perdantes clôturées',async()=>{
    await source(t);const a=await candidate(t,2),b=await candidate(t,3),id=await selection(t,[a,b])
    let sf=(await state(t)).opportunities.find(o=>o.id===id)!.smartFillControl!
    expect(sf.stage).toBe('selected');expect((await state(t)).messages.filter(m=>m.purpose.includes('W12'))).toHaveLength(0)
    await command(t,{type:'SmartFillActivated',opportunityId:id,expectedVersion:sf.version,reason:'En attente locale, aucun contact attesté'})
    sf=(await state(t)).opportunities.find(o=>o.id===id)!.smartFillControl!
    const request={type:'SmartFillAccepted' as const,opportunityId:id,expectedVersion:sf.version,customerId:a,agendaChecked:true,agendaReference:'Agenda revérifié juste avant réservation',bookingReference:'RESERVATION-SYNTHETIQUE-001',reason:'Acceptation synthétique déclarée'}
    const result=await Promise.all([t.app.command(B,pro,request),t.app.command(B,pro,{...request,customerId:b})])
    expect(result.filter(r=>r.value.ok)).toHaveLength(1)
    const s=await state(t),o=s.opportunities.find(x=>x.id===id)!
    expect(o.status).toBe('won');expect(o.smartFillControl?.stage).toBe('won')
    expect(o.smartFillControl?.proposals.map(p=>p.status).sort()).toEqual(['accepted','closed'])
    expect(s.appointments.filter(x=>x.bookingOrigin==='smartfill')).toHaveLength(1)
    expect(s.appointments.find(x=>x.id===o.resultAppointmentId)?.attribution).toBe('smartfill')
    expect(s.appointments.find(x=>x.id===o.resultAppointmentId)?.paymentProof).toBeUndefined()
    await rejected(t,request)
  })

  it('agenda externe revérifié, STOP et expiration empêchent toute réservation',async()=>{
    await source(t);const c=await candidate(t,2),d=await candidate(t,3),o=(await state(t)).opportunities.find(x=>x.kind==='smartfill')!
    await rejected(t,{type:'SmartFillPrepared',opportunityId:o.id,expectedVersion:0,serviceId:'pose',customerIds:[c],expiresAt:new Date(T0.getTime()+24*H).toISOString(),agendaChecked:false,agendaReference:'',reason:'Tentative sans contrôle'})
    const id=await selection(t,[c,d]);let sf=(await state(t)).opportunities.find(x=>x.id===id)!.smartFillControl!
    await command(t,{type:'SmartFillActivated',opportunityId:id,expectedVersion:sf.version,reason:'Attente locale'})
    sf=(await state(t)).opportunities.find(x=>x.id===id)!.smartFillControl!
    await rejected(t,{type:'SmartFillAccepted',opportunityId:id,expectedVersion:sf.version,customerId:c,agendaChecked:false,agendaReference:'',bookingReference:'REF-SYNTHETIQUE',reason:'Sans recontrôle'})
    await command(t,{type:'ConsentChanged',customerId:c,change:{channel:'sms',purpose:'marketing',state:'opposed',source:'pro_declared',proofRef:'STOP synthétique'}})
    sf=(await state(t)).opportunities.find(x=>x.id===id)!.smartFillControl!
    await rejected(t,{type:'SmartFillAccepted',opportunityId:id,expectedVersion:sf.version,customerId:c,agendaChecked:true,agendaReference:'Agenda vérifié',bookingReference:'REF-SYNTHETIQUE',reason:'Après STOP'})
    expect((await state(t)).opportunities.find(x=>x.id===id)?.smartFillControl?.proposals.find(p=>p.customerId===c)?.status).toBe('closed')
    t.clock.advance(25*H)
    const restarted=createNoviaApp({db:t.db,clock:t.clock})
    expect(await restarted.runDueJobs()).toBeGreaterThan(0)
    expect(await restarted.runDueJobs()).toBe(0)
    const s=await state(t);expect(s.opportunities.find(x=>x.id===id)?.smartFillControl?.stage).toBe('expired');expect(s.appointments.filter(x=>x.bookingOrigin==='smartfill')).toHaveLength(0)
    expect((await t.db.businessTx(B,async q=>(await q.query("select status from scheduled_jobs where business_id=$1 and kind='SmartFillDue'",[B])).rows))[0].status).toBe('done')
  })

  it('une commande de réservation directe ne contourne pas la validation SmartFill',async()=>{
    await source(t);const c=await candidate(t,2),id=await selection(t,[c])
    await rejected(t,{type:'BookingCreated',serviceId:'pose',start:slot,customerId:c,leadSource:'phone',origin:'smartfill',opportunityId:id})
    expect((await state(t)).appointments.filter(a=>a.bookingOrigin==='smartfill')).toHaveLength(0)
  })

  it('même annulation reçue trois fois : une seule séquence et une seule opportunité par rôle',async()=>{
    const a=await command(t,{type:'BookingCreated',serviceId:'pose',start:slot,contact:contact(1),leadSource:'manual',origin:'pro'}) as {id:string}
    const event={type:'BookingCancelled' as const,appointmentId:a.id,statusSource:'cockpit' as const,source:'pilot-test' as const,eventId:'e2-cancel-once',occurredAt:T0.toISOString()}
    const results=[];for(let i=0;i<3;i++)results.push((await t.app.ingest(B,pro,event)).value)
    expect(results.filter(x=>x.duplicate)).toHaveLength(2)
    const s=await state(t);expect(s.runs.filter(r=>r.workflow==='W03'&&r.appointmentId===a.id)).toHaveLength(1)
    expect(s.opportunities.filter(o=>o.kind==='smartfill'&&o.sourceAppointmentId===a.id)).toHaveLength(1)
    expect(s.opportunities.filter(o=>o.kind==='cancellation_recovery'&&o.sourceAppointmentId===a.id)).toHaveLength(1)
  })

  it('créneau devenu occupé avant acceptation : refus atomique sans double réservation',async()=>{
    await source(t);const c=await candidate(t,2),id=await selection(t,[c])
    await command(t,{type:'SmartFillActivated',opportunityId:id,expectedVersion:1,reason:'Attente locale'})
    await command(t,{type:'BookingCreated',serviceId:'pose',start:slot,contact:contact(4),leadSource:'manual',origin:'pro'})
    await rejected(t,{type:'SmartFillAccepted',opportunityId:id,expectedVersion:2,customerId:c,agendaChecked:true,agendaReference:'Contrôle humain synthétique',bookingReference:'RESERVATION-EXTERNE-002',reason:'Acceptation tardive'})
    expect((await state(t)).appointments.filter(a=>a.start===slot&&a.status==='booked')).toHaveLength(1)
  })

  it('correction du rendez-vous d’origine : propositions et échéance deviennent obsolètes',async()=>{
    const a=await source(t),c=await candidate(t,2),id=await selection(t,[c])
    await command(t,{type:'BookingRescheduled',appointmentId:a.id,newStart:new Date(T0.getTime()+72*H).toISOString(),statusSource:'cockpit'})
    const s=await state(t);expect(s.opportunities.find(o=>o.id===id)?.status).toBe('lost');expect(s.opportunities.find(o=>o.id===id)?.smartFillControl?.stage).toBe('closed')
    const jobs=await t.db.businessTx(B,async q=>(await q.query("select status from scheduled_jobs where business_id=$1 and kind='SmartFillDue'",[B])).rows)
    expect(jobs[0]?.status).toBe('cancelled')
  })

  it('Recovery : pause, retour de main insuffisant, reprise explicite et refus',async()=>{
    const a=await source(t),r=(await state(t)).runs.find(x=>x.appointmentId===a.id&&x.workflow==='W03')!
    expect(r.state).toBe('active')
    await command(t,{type:'RecoveryControlled',runId:r.id,action:'pause',reason:'Vérification humaine synthétique'})
    await command(t,{type:'HumanTakeoverChanged',customerId:a.customerId,value:false})
    expect((await state(t)).runs.find(x=>x.id===r.id)?.state).toBe('paused')
    await command(t,{type:'RecoveryControlled',runId:r.id,action:'resume',reason:'Situation vérifiée explicitement'})
    expect((await state(t)).runs.find(x=>x.id===r.id)?.state).toBe('active')
    await command(t,{type:'RecoveryControlled',runId:r.id,action:'decline',reason:'Refus déclaré synthétique'})
    const s=await state(t);expect(s.runs.find(x=>x.id===r.id)?.state).toBe('stopped');expect(s.opportunities.find(x=>x.kind==='cancellation_recovery')?.status).toBe('lost')
    expect(s.messages.filter(m=>m.purpose.startsWith('W03'))).toHaveLength(0)
  })

  it('Recovery : STOP avant sortie de file bloque le message décidé',async()=>{
    const a=await source(t),r=(await state(t)).runs.find(x=>x.appointmentId===a.id&&x.workflow==='W03')!
    t.clock.advance(3*H)
    await t.app.withBusiness(B,pro,u=>u.engine.execute({type:'SequenceStepDue',runId:r.id,source:'novia-engine',eventId:'e2-due'}))
    expect((await state(t)).messages.filter(m=>m.purpose.startsWith('W03'))).toHaveLength(1)
    await command(t,{type:'ConsentChanged',customerId:a.customerId,change:{channel:'sms',purpose:'marketing',state:'opposed',source:'pro_declared',proofRef:'STOP synthétique avant file'}})
    const s=await state(t);expect(s.messages.find(m=>m.purpose.startsWith('W03'))?.status).toBe('blocked')
    expect(s.outbox.find(o=>o.key.startsWith('W03:'))?.status).toBe('blocked')
  })
})
