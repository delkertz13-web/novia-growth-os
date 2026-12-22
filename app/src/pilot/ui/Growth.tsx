/** E2 : contrôle local des récupérations et des créneaux, sans transport externe. */
import { useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { novia, readStatus, refreshData } from '../../domain'
import { formatIn, parseWall, weekday, minutesOfDay } from '../../core/time'
import { smartFillFunnel } from '../../core/smartfill'
import { marketingBlock } from '../../engine/cadence'
import { expectedJobs } from '../../engine/schedule'
import { fmt, useDemoState, useNow } from '../../ui/common'
import type { Opportunity, WorkflowRun } from '../../core/types'
import { ActionMsg, PilotPage, useAction } from './kit'
import './acquisition.css'

const when=(iso:string)=>fmt.date(iso,{dateStyle:'short',timeStyle:'short'})
const stages:Record<string,string>={selected:'Candidates sélectionnées',waiting:'En attente d’une acceptation déclarée',expired:'Expiré',closed:'Clôturé',won:'Réservé'}
const status:Record<string,string>={selected:'Sélection locale',waiting:'En attente locale',accepted:'Acceptation déclarée',closed:'Clôturée',expired:'Expirée'}
const dateValue=(d:Date)=>{
  const y=formatIn(d,novia.timeZone,{year:'numeric',month:'2-digit',day:'2-digit'}).split('/').reverse().join('-')
  const h=formatIn(d,novia.timeZone,{hour:'2-digit',minute:'2-digit',hour12:false})
  return `${y}T${h}`
}

export function Growth(){
  const state=useDemoState(), now=useNow(), reading=useSyncExternalStore(readStatus.subscribe,readStatus.get), action=useAction()
  const unavailable=reading.phase!=='ready'||action.busy
  const runs=state.runs.filter(r=>['W03','W04'].includes(r.workflow)).sort((a,b)=>b.startedAt.localeCompare(a.startedAt))
  const opportunities=state.opportunities.filter(o=>o.kind==='smartfill').sort((a,b)=>b.createdAt.localeCompare(a.createdAt))
  const act=async(label:string,work:()=>Promise<{ok:boolean;error?:string}>)=>action.run(async()=>{const r=await work();if(!r.ok)throw new Error(r.error);},label)
  return <PilotPage title="Récupérations et créneaux" eyebrow="Décisions locales · contrôle humain" back="/pro/novia" navigation={false}><div className="e1">
    <p className="pl-banner">Données synthétiques uniquement. Les décisions et réservations NOVIA sont enregistrées localement. Une sélection ne prouve aucun contact ; aucun SMS, appel ou e-mail ne part.</p>
    {reading.phase!=='ready'&&<p role="alert" className="pl-msg pl-msg--error">Données indisponibles ou en cours de chargement. <button className="btn btn--ghost" onClick={()=>void refreshData().catch(()=>undefined)}>Réessayer</button></p>}
    <ActionMsg msg={action.msg}/>
    <section className="pl-card"><h2>Annulations et absences à traiter</h2><p className="pl-msg">Une absence n’est jamais déduite de l’heure : elle doit être déclarée. NOVIA garde la trace de l’origine, du motif et des pauses.</p>
      {!runs.length&&<p>Aucun suivi de récupération enregistré.</p>}
      {runs.map(r=><RecoveryCard key={r.id} run={r} state={state} now={now} unavailable={unavailable} act={act}/>)}
    </section>
    <section className="pl-card"><h2>Créneaux libérés à examiner</h2><p className="pl-msg">L’agenda de référence fait foi. Une copie ou un export externe ne donne jamais une disponibilité en temps réel. Une seule réservation peut gagner un créneau.</p>
      {!opportunities.length&&<p>Aucun créneau libéré enregistré.</p>}
      {opportunities.map(o=><SmartFillCard key={o.id} opportunity={o} state={state} now={now} unavailable={unavailable} act={act}/>)}
    </section>
    <section className="pl-card"><h2>Lecture des résultats</h2><p>Potentiel : montant estimé du créneau. Réservé : rendez-vous créé. Confirmé : déclaration ou preuve de paiement enregistrée séparément. Une sélection ou une acceptation déclarée ne vaut pas un encaissement.</p><Link to="/pro/revenue">Voir les résultats et leurs preuves</Link></section>
  </div></PilotPage>
}

type Act=(label:string,work:()=>Promise<{ok:boolean;error?:string}>)=>Promise<boolean>
type State=ReturnType<typeof useDemoState>

function RecoveryCard({run,state,now,unavailable,act}:{run:WorkflowRun;state:State;now:Date;unavailable:boolean;act:Act}){
  const [reason,setReason]=useState('')
  const c=state.customers.find(x=>x.id===run.customerId), a=state.appointments.find(x=>x.id===run.appointmentId)
  const opportunity=state.opportunities.find(o=>o.kind!=='smartfill'&&o.sourceAppointmentId===run.appointmentId)
  const due=expectedJobs(state,{...novia.profile.rules,sendWindow:state.settings.sendWindow},novia.timeZone,now).find(j=>j.kind==='SequenceStepDue'&&j.runId===run.id)
  const origin=[...(a?.history??[])].reverse().find(h=>h.to===(run.workflow==='W03'?'cancelled':'no_show'))
  const msgs=state.messages.filter(m=>m.customerId===run.customerId&&m.appointmentId===run.appointmentId&&m.purpose.startsWith(run.workflow))
  const on=(kind:'pause'|'resume'|'decline')=>void act(kind==='pause'?'Suivi suspendu.':kind==='resume'?'Suivi repris après contrôle.':'Suivi clôturé.',()=>novia.pro.controlRecovery({type:'RecoveryControlled',runId:run.id,action:kind,reason})).then(ok=>{if(ok)setReason('')})
  return <article className="pl-card pl-card--inner"><h3>{run.workflow==='W03'?'Annulation':'Absence déclarée'} · {c?`${c.firstName} ${c.lastName}`:'Cliente à vérifier'}</h3>
    <p>Origine : {a?.ref??'RDV à vérifier'} · {a?.provenance??'source à vérifier'} · {a?when(a.start):'date inconnue'}. Déclaration : {origin?`${origin.source} le ${when(origin.at)}`:'à vérifier'}. Opportunité : {opportunity?.status==='open'?'potentiel '+fmt.eur(opportunity.amount):opportunity?.status==='won'?'réservée':'clôturée'}.</p>
    <p>Pourquoi : {run.workflow==='W03'?'annulation déclarée':'absence déclarée'} ; état : {run.state==='active'?'suivi actif':run.state==='paused'?'suspendu':run.state==='completed'?'terminé':'arrêté'} ; prochaine échéance : {due?when(due.dueAt.toISOString()):'aucune tâche active'} ; étape {run.step}, {run.messagesSent} décision(s) de message. {run.recoveryControl?.held&&`Reprise explicite requise : ${run.recoveryControl.reason}`}</p>
    <p>Messages locaux : {msgs.length?msgs.map(m=>`${m.status??'en file'} (${when(m.at)})`).join(' · '):'aucun'}. Une décision locale n’atteste aucun envoi.</p>
    {['active','paused'].includes(run.state)&&<><label className="pl-label">Motif de la décision humaine<textarea value={reason} maxLength={500} onChange={e=>setReason(e.target.value)}/></label><div className="pl-row">
      {c?.humanTakeover&&<button className="btn btn--ghost" disabled={unavailable} onClick={()=>void act('Main rendue ; le suivi reste suspendu.',()=>novia.pro.letNoviaHandle(c.id))}>Rendre la main sans relancer</button>}
      {run.state==='active'&&<button className="btn btn--ghost" disabled={unavailable||!reason.trim()} onClick={()=>on('pause')}>Suspendre</button>}
      {run.state==='paused'&&run.recoveryControl?.held&&<button className="btn btn--primary" disabled={unavailable||!reason.trim()||!!c?.humanTakeover} onClick={()=>on('resume')}>Reprendre après vérification</button>}
      <button className="btn btn--ghost" disabled={unavailable||!reason.trim()} onClick={()=>on('decline')}>Clôturer sans relance</button>
    </div></>}
    <details><summary>Historique du suivi</summary><ol>{run.actions.map((x,i)=><li key={i}>{when(x.at)} · {x.label}</li>)}</ol></details>
  </article>
}

function SmartFillCard({opportunity:o,state,now,unavailable,act}:{opportunity:Opportunity;state:State;now:Date;unavailable:boolean;act:Act}){
  const [serviceId,setServiceId]=useState(()=>state.appointments.find(a=>a.id===o.sourceAppointmentId)?.serviceId??'')
  const [chosen,setChosen]=useState<string[]>([]),[expiry,setExpiry]=useState(()=>dateValue(new Date(Math.min(new Date(o.slotStart??now).getTime()-3600000,now.getTime()+24*3600000))))
  const [reference,setReference]=useState(''),[bookingReference,setBookingReference]=useState(''),[checked,setChecked]=useState(false),[reason,setReason]=useState('')
  const sf=o.smartFillControl, source=state.appointments.find(a=>a.id===o.sourceAppointmentId), external=novia.profile.schedule.authority.value!=='novia'
  const funnel=o.slotStart?smartFillFunnel({slotStart:new Date(o.slotStart),slotDurationMin:o.slotDurationMin??0,customers:state.customers,appointments:state.appointments,waitlist:state.waitlist,services:novia.profile.services.items,now}):undefined
  const day=o.slotStart?weekday(new Date(o.slotStart),novia.timeZone):-1,minutes=o.slotStart?minutesOfDay(new Date(o.slotStart),novia.timeZone):-1
  const period=minutes<720?'matin':minutes<1020?'apres-midi':'soir'
  const candidates=(funnel?.contactable??[]).filter(c=>state.waitlist.some(w=>w.customerId===c.id&&w.serviceId===serviceId&&(!w.days.length||w.days.includes(day))&&(!w.periods.length||w.periods.includes(period)))&&!marketingBlock(state,novia.profile,c.id,'W12',now,false))
  const toggle=(id:string)=>setChosen(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id])
  const send=(kind:'prepare'|'activate'|'accept'|'decline',customerId?:string)=>{
    const r=reason.trim();if(!r)return
    const body={opportunityId:o.id,expectedVersion:sf?.version??0,reason:r}
    const job=kind==='prepare'?novia.pro.prepareSmartFill({type:'SmartFillPrepared',...body,serviceId,customerIds:chosen,expiresAt:parseWall(expiry+':00',novia.timeZone).toISOString(),agendaChecked:checked,agendaReference:reference}):kind==='activate'?novia.pro.activateSmartFill({type:'SmartFillActivated',...body}):kind==='accept'?novia.pro.acceptSmartFillDeclared({type:'SmartFillAccepted',...body,customerId:customerId!,agendaChecked:checked,agendaReference:reference,bookingReference}):novia.pro.declineSmartFill({type:'SmartFillDeclined',...body,customerId:customerId!})
    void act(kind==='accept'?'Réservation unique enregistrée.':'Décision locale enregistrée.',()=>job).then(ok=>{if(ok)setReason('')})
  }
  return <article className="pl-card pl-card--inner"><h3>{o.slotStart?when(o.slotStart):'Créneau à vérifier'} · {sf?stages[sf.stage]:o.status==='open'?'À examiner':o.status==='won'?'Réservé':'Clôturé'}</h3>
    <p>Origine : annulation {source?.ref??'à vérifier'} · {source?.provenance??'source inconnue'}. Potentiel : {fmt.eur(o.amount)}. {o.status==='won'&&o.resultAppointmentId?`Réservé : ${o.resultAppointmentId}.`:'Aucun revenu réservé ni confirmé par cette proposition.'}</p>
    <p>Agenda faisant foi : {novia.profile.schedule.authority.value}. {external?'Vérification humaine externe requise à chaque réservation ; disponibilité inconnue en temps réel. Déclarez une référence de réservation réellement obtenue dans cet agenda avant de marquer le créneau réservé.':'NOVIA revérifie le créneau dans son agenda avant réservation.'}</p>
    {o.status==='open'&&<>
      {!sf&&<><label className="pl-label">Prestation<select value={serviceId} onChange={e=>{setServiceId(e.target.value);setChosen([])}}><option value="">Choisir</option>{novia.profile.services.items.filter(s=>s.active).map(s=><option key={s.id} value={s.id}>{s.name} · {s.durationMin} min</option>)}</select></label>
      <p>Liste d’attente compatible et accords vérifiés : {candidates.length}. Les autres fiches restent exclues ; aucun contact attesté.</p>
      <div className="e1-queue">{candidates.map(c=><label key={c.id} className="pl-check"><input type="checkbox" checked={chosen.includes(c.id)} onChange={()=>toggle(c.id)}/>{c.firstName} {c.lastName} · attente déclarée</label>)}</div>
      <label className="pl-label">Échéance avant le créneau<input type="datetime-local" value={expiry} onChange={e=>setExpiry(e.target.value)}/></label></>}
      {sf&&<><p>Statut : {stages[sf.stage]}. Contrôle d’agenda : {when(sf.checkedAt)}{sf.agendaReference?` · référence ${sf.agendaReference}`:''}{sf.bookingReference?` · réservation ${sf.bookingReference}`:''}. Échéance : {when(sf.expiresAt)}.</p>{sf.proposals.map(p=><div key={p.customerId} className="pl-row"><span>{state.customers.find(c=>c.id===p.customerId)?.firstName??'Cliente à vérifier'} : {status[p.status]} · {p.reason}</span>{sf.stage==='waiting'&&p.status==='waiting'&&<><button className="btn btn--primary" disabled={unavailable||!reason.trim()||external&&(!checked||!reference.trim()||!bookingReference.trim())} onClick={()=>send('accept',p.customerId)}>Déclarer l’acceptation et réserver</button><button className="btn btn--ghost" disabled={unavailable||!reason.trim()} onClick={()=>send('decline',p.customerId)}>Déclarer le refus</button></>}</div>)}</>}
      {external&&<><label className="pl-label">Référence de contrôle dans l’agenda faisant foi<input type="text" maxLength={300} value={reference} onChange={e=>setReference(e.target.value)}/></label><label className="pl-check"><input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)}/> J’ai vérifié le créneau dans l’agenda de référence</label></>}
      {external&&sf?.stage==='waiting'&&<label className="pl-label">Référence de la réservation créée dans cet agenda<input type="text" maxLength={300} value={bookingReference} onChange={e=>setBookingReference(e.target.value)}/></label>}
      <label className="pl-label">Pourquoi cette décision ?<textarea value={reason} maxLength={500} onChange={e=>setReason(e.target.value)}/></label>
      {!sf&&<button className="btn btn--primary" disabled={unavailable||!reason.trim()||!serviceId||!chosen.length||external&&(!checked||!reference.trim())} onClick={()=>send('prepare')}>Valider la sélection locale</button>}
      {sf?.stage==='selected'&&<button className="btn btn--primary" disabled={unavailable||!reason.trim()} onClick={()=>send('activate')}>Mettre en attente locale</button>}
    </>}
    {sf&&<details><summary>Historique des décisions</summary><ol>{sf.history.map((h,i)=><li key={i}>{when(h.at)} · {h.actor} · {h.action} : {h.reason}</li>)}</ol></details>}
  </article>
}
