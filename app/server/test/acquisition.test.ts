/** E1 : scénarios d'acceptation sur vraie API, vraie authentification et PostgreSQL/RLS. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setup, T0, pro } from './fixtures'
import { device, startServer } from './http-client'
import { hasPg } from './pg'
import { emptySetup, validateSetup } from '../../src/config/setup'
import { prospectMetrics, type Prospect } from '../../src/core/prospects'
import { approveTemplate, createTemplateDraft } from '../repositories/pilot'

describe.skipIf(!hasPg())('E1 : acquisition et conversion persistantes', () => {
  let t: Awaited<ReturnType<typeof setup>>, server: Awaited<ReturnType<typeof startServer>>, owner: ReturnType<typeof device>, employee: ReturnType<typeof device>
  const A='/api/b/e1-a',B='/api/b/e1-b',slot=new Date(T0.getTime()+3*3600000).toISOString()
  const capture=(key='capture1',phone='0600000001')=>({type:'ProspectCaptured',requestKey:key,contact:{firstName:'Synthétique',lastName:'QA',phone,email:''},leadSource:'phone',channel:'phone',sourceRef:'Appel synthétique 001',serviceId:'pose',question:'Quel prix ?',constraints:'Après midi',missing:[],reason:'Demande synthétique explicitement saisie'})
  const send=async(body:unknown,d=owner)=>{ const r=await d.call('POST',A+'/commands',body); expect(r.status).toBe(200);return r.body.result }
  const state=async()=> (await owner.call('GET',A+'/state')).body.state
  const lead=async(id?:string):Promise<Prospect> => {const rows=(await state()).prospects;return id?rows.find((p:Prospect)=>p.id===id):rows[0]}
  const move=async(type:string,p:Prospect,extra:Record<string,unknown>={})=>send({type,prospectId:p.id,expectedVersion:p.version,reason:'Contrôle humain synthétique',...extra})
  const ready=async(key='capture1',phone='0600000001',start=slot)=>{
    let r=await send(capture(key,phone));expect(r.ok).toBe(true)
    let p=r.value as Prospect
    expect((await move('ProspectClarified',p,{serviceId:'pose',question:'Quel prix ?',constraints:'Après midi',missing:[]})).ok).toBe(true)
    p=await lead(p.id);expect((await move('ProspectQualified',p)).ok).toBe(true)
    p=await lead(p.id);expect((await move('ProspectProposed',p,{start,externalReference:'EXTERNE-'+key,externalChecked:true})).ok).toBe(true)
    p=await lead(p.id);expect((await move('ProspectAwaiting',p)).ok).toBe(true)
    return lead(p.id)
  }
  beforeEach(async()=>{
    t=await setup({businesses:[{id:'e1-a',verified:true},{id:'e1-b',verified:true}]});server=await startServer(t)
    owner=device(server.base);employee=device(server.base)
    await owner.acceptInvitation(await server.auth.createInvitation('e1-a','OWNER','QA E1 propriétaire','system:test'))
    await employee.acceptInvitation(await server.auth.createInvitation('e1-a','PRO','QA E1 professionnelle','system:test'))
  })
  afterEach(async()=>{await server.close();await t.close()})
  async function allowFollowUp(p:Prospect){
    for (const purpose of ['transactional','marketing']) expect((await send({type:'ConsentChanged',customerId:p.customerId,change:{channel:'sms',purpose,state:'granted',source:'pro_declared',proofRef:'Accord synthétique explicite'}})).ok).toBe(true)
    await t.db.businessTx('e1-a',async c=>{const version=await createTemplateDraft(c,'e1-a','W01.followup','Bonjour {firstName}, souhaitez-vous poursuivre votre demande auprès de {business} ?',pro,T0);await approveTemplate(c,'e1-a','W01.followup',version,pro,T0)})
  }
  it('demande → clarification → qualification → proposition → réservation ; auteur, provenance et historique persistants',async()=>{
    let p=await ready();const r=await move('ProspectConverted',p,{externalChecked:true});expect(r.ok).toBe(true)
    p=await lead(p.id);expect(p.stage).toBe('converted');expect(p.source).toBe('phone');expect(p.provenance).toBe('OWNER_MANUAL')
    expect(p.history.map(h=>h.to)).toEqual(['received','clarify','qualified','proposed','waiting','converted'])
    expect(p.history.every(h=>h.actor.startsWith('user:')&&h.at&&h.reason&&h.provenance==='OWNER_MANUAL')).toBe(true)
    const s=await state();expect(s.appointments).toHaveLength(1);expect(s.appointments[0].attribution).toBe('direct');expect(s.appointments[0].paymentProof).toBeUndefined()
    expect(s.customers[0].consent).toEqual({transactional:false,marketing:false})
    expect(s.messages).toHaveLength(0)
  })
  it('réémission exacte, clé réutilisée et concurrence de captures : une seule demande et un seul contact',async()=>{
    const r=await Promise.all([send(capture()),send(capture()),send(capture('capture2'))]);expect(r.every(x=>x.ok)).toBe(true)
    expect((await state()).prospects).toHaveLength(1);expect((await state()).customers).toHaveLength(1)
    expect((await send({...capture(),constraints:'Autre demande'})).ok).toBe(false)
  })
  it('coordonnées et identité discordantes : aucune fusion automatique ni écrasement de la fiche',async()=>{
    expect((await send(capture())).ok).toBe(true)
    const conflicting={...capture('another'),sourceRef:'Autre appel synthétique',contact:{...capture().contact,firstName:'Autre identité'}}
    expect((await send(conflicting)).ok).toBe(false)
    expect((await state()).customers).toHaveLength(1);expect((await state()).prospects).toHaveLength(1)
    expect((await state()).customers[0].firstName).toBe('Synthétique')
  })
  it('deux transitions concurrentes : un seul succès, écriture périmée refusée',async()=>{
    const p=(await send(capture())).value
    const r=await Promise.all([move('ProspectQualified',p),move('ProspectClosed',p,{closure:'refused'})]);expect(r.filter(x=>x.ok)).toHaveLength(1)
    expect((await lead()).version).toBe(2)
  })
  it('deux conversions concurrentes et relecture : une réservation, une conversion',async()=>{
    const p=await ready();const r=await Promise.all([move('ProspectConverted',p,{externalChecked:true}),move('ProspectConverted',p,{externalChecked:true})]);expect(r.every(x=>x.ok)).toBe(true)
    expect((await state()).appointments).toHaveLength(1);expect((await lead()).stage).toBe('converted')
  })
  it('deux prospects concurrents sur le même créneau : une seule réservation',async()=>{
    const a=await ready('capture-a','0600000001'),b=await ready('capture-b','0600000002')
    const r=await Promise.all([move('ProspectConverted',a,{externalChecked:true}),move('ProspectConverted',b,{externalChecked:true})])
    expect(r.filter(x=>x.ok)).toHaveLength(1);expect((await state()).appointments).toHaveLength(1)
  })
  it('profil incomplet, FAQ non approuvée et sensible : clarification, aucun prix/réponse inventé',async()=>{
    let p=(await send(capture())).value
    await t.db.businessTx('e1-a',c=>c.query("update faq_entries set status='DRAFT' where business_id=$1",['e1-a']))
    expect((await move('ProspectQualified',p)).ok).toBe(false)
    expect((await move('ProspectClarified',p,{serviceId:'pose',question:'Réaction allergique',constraints:'',missing:[]})).ok).toBe(true)
    p=await lead();expect((await move('ProspectQualified',p)).ok).toBe(false)
    await t.db.businessTx('e1-a',c=>c.query("update business_profiles set profile=jsonb_set(profile,'{services,status}','\"estimated\"') where business_id=$1",['e1-a']))
    expect((await move('ProspectQualified',p)).ok).toBe(false);expect((await state()).messages).toHaveLength(0)
  })
  it('agenda externe : contrôle humain obligatoire à la proposition ET à la conversion',async()=>{
    let p=(await send(capture())).value;expect((await move('ProspectQualified',p)).ok).toBe(true);p=await lead()
    expect((await move('ProspectProposed',p,{start:slot,externalReference:'',externalChecked:false})).ok).toBe(false)
    expect((await move('ProspectProposed',p,{start:slot,externalReference:'REF-SYNTHETIQUE',externalChecked:true})).ok).toBe(true)
    p=await lead();expect((await move('ProspectAwaiting',p)).ok).toBe(true);p=await lead()
    expect((await move('ProspectConverted',p,{externalChecked:false})).ok).toBe(false);expect((await state()).appointments).toHaveLength(0)
  })
  it('tarif changé après proposition : réservation refusée sans montant fictif ni écriture partielle',async()=>{
    const p=await ready(),profile=(await owner.call('GET',A+'/onboarding')).body.profile
    expect((await owner.call('PUT',A+'/profile/services',{value:{status:'verified',items:profile.services.items.map((s:{price:number})=>({...s,price:60}))}})).status).toBe(200)
    expect((await move('ProspectConverted',p,{externalChecked:true})).ok).toBe(false);expect((await state()).appointments).toHaveLength(0)
  })
  it('agenda NOVIA : créneaux calculés puis refus d’un créneau pris avant validation finale',async()=>{
    expect((await owner.call('PUT',A+'/profile/schedule',{value:{authority:{value:'novia',status:'verified'},externalReminders:{value:false,status:'verified'}}})).status).toBe(200)
    const profile=(await owner.call('GET',A+'/onboarding')).body.profile
    expect((await owner.call('PUT',A+'/profile/hours',{value:{openingHours:profile.identity.openingHours,breaks:{value:[],status:'verified'}}})).status).toBe(200)
    const p=await ready()
    expect((await send({type:'BookingCreated',serviceId:'pose',start:slot,contact:{firstName:'Autre',lastName:'Synthétique',phone:'0600000002',email:''},leadSource:'manual',origin:'pro'})).ok).toBe(true)
    expect((await move('ProspectConverted',p,{externalChecked:false})).ok).toBe(false);expect((await state()).appointments).toHaveLength(1)
  })
  it('STOP avant et après qualification : aucun accord implicite ni relance après réinscription sans reprise explicite',async()=>{
    let p=(await send(capture())).value
    expect((await send({type:'ConsentChanged',customerId:p.customerId,change:{channel:'sms',purpose:'marketing',state:'opposed',source:'pro_declared',proofRef:'STOP synthétique'}})).ok).toBe(true)
    p=await ready('capture2');await allowFollowUp(p)
    expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(false)
    expect((await state()).customers[0].optOut).toBe(true)
  })
  it('reprise humaine, refus et réservation obtenue ailleurs arrêtent le suivi sans conversion fictive',async()=>{
    let p=await ready('capture1','0600000001',new Date(T0.getTime()+51*3600000).toISOString());await allowFollowUp(p);expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(true)
    p=await lead()
    expect((await send({type:'HumanTakeoverChanged',customerId:p.customerId,value:true})).ok).toBe(true)
    expect((await lead()).followUp?.status).toBe('paused')
    expect((await send({type:'HumanTakeoverChanged',customerId:p.customerId,value:false})).ok).toBe(true)
    expect((await lead()).followUp?.status).toBe('paused')
    expect((await state()).runs.find((r:{id:string})=>r.id===p.followUp?.runId)?.state).toBe('paused')
    p=await lead();expect((await move('ProspectClosed',p,{closure:'booked_elsewhere'})).ok).toBe(true)
    expect((await state()).appointments).toHaveLength(0);expect((await state()).runs.every((r:{state:string})=>r.state!=='active')).toBe(true)
  })
  it('refus, abandon et doublon : clôtures persistantes sans réouverture ou conversion inventée',async()=>{
    const first=(await send(capture('refusal'))).value
    expect((await move('ProspectClosed',first,{closure:'refused'})).ok).toBe(true)
    const second=(await send({...capture('abandon','0600000002'),sourceRef:'Autre appel synthétique'})).value
    expect((await move('ProspectClosed',second,{closure:'abandoned'})).ok).toBe(true)
    const duplicate=(await send({...capture('duplicate'),sourceRef:'Doublon déclaré à vérifier'})).value
    expect((await move('ProspectClosed',duplicate,{closure:'duplicate',duplicateOf:first.id})).ok).toBe(true)
    expect((await move('ProspectQualified',await lead(duplicate.id))).ok).toBe(false)
    expect((await state()).appointments).toHaveLength(0)
  })
  it('responsabilité inconnue/externe bloque réellement W01, même changée après planification',async()=>{
    let p=await ready('capture1','0600000001',new Date(T0.getTime()+51*3600000).toISOString());await allowFollowUp(p)
    expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(true)
    const o=(await owner.call('GET',A+'/onboarding')).body.profile.setup;const data=o.sections.responsibilities;data.followUp={value:'external',status:'verified'}
    expect((await owner.call('PUT',A+'/profile/setup',{value:{section:'responsibilities',data,note:'Prestataire synthétique',expectedVersion:o.version}})).status).toBe(200)
    t.clock.advance(25*3600000);await t.app.runDueJobs()
    expect((await state()).messages.filter((m:{purpose:string})=>m.purpose.startsWith('W01'))).toHaveLength(0)
    p=await lead();expect(p.followUp?.status).toBe('paused');expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(false)
  })
  it('W01 : une ancienne preuve ne justifie pas un nouvel accord SMS non prouvé après retrait',async()=>{
    let p=await ready('capture1','0600000001',new Date(T0.getTime()+51*3600000).toISOString());await allowFollowUp(p)
    expect((await send({type:'ConsentChanged',customerId:p.customerId,change:{channel:'sms',purpose:'marketing',state:'withdrawn',source:'pro_declared',proofRef:'Retrait synthétique'}})).ok).toBe(true)
    expect((await send({type:'ConsentChanged',customerId:p.customerId,change:{channel:'sms',purpose:'marketing',state:'granted',source:'pro_declared'}})).ok).toBe(true)
    p=await lead();expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(false)
    expect((await state()).messages.filter((m:{purpose:string})=>m.purpose.startsWith('W01'))).toHaveLength(0)
  })
  it('W01 : une décision shadow, échéance rejouée sans double message et STOP avant traitement de la file',async()=>{
    let p=await ready('capture1','0600000001',new Date(T0.getTime()+51*3600000).toISOString());await allowFollowUp(p);expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(true)
    p=await lead();t.clock.advance(25*3600000)
    await t.app.withBusiness('e1-a',pro,async u=>{await u.engine.execute({type:'SequenceStepDue',runId:p.followUp!.runId});await u.engine.execute({type:'SequenceStepDue',runId:p.followUp!.runId});await u.engine.execute({type:'ConsentChanged',customerId:p.customerId,change:{channel:'sms',purpose:'marketing',state:'opposed',source:'pro_declared',proofRef:'STOP avant flush'}})})
    await t.app.flushOutbox('e1-a')
    const s=await state();const messages=s.messages.filter((m:{purpose:string})=>m.purpose.startsWith('W01'));expect(messages).toHaveLength(1);expect(messages[0].status).toBe('blocked')
    expect(s.outbox.find((o:{ref:string})=>o.ref===messages[0].id).attempts).toBe(0)
  })
  it('W01 : modèle remplacé après décision, ancien corps bloqué avant traitement de la file',async()=>{
    let p=await ready('capture1','0600000001',new Date(T0.getTime()+51*3600000).toISOString());await allowFollowUp(p)
    expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(true);p=await lead();t.clock.advance(25*3600000)
    await t.app.withBusiness('e1-a',pro,async u=>{await u.engine.execute({type:'SequenceStepDue',runId:p.followUp!.runId})})
    const draft=await owner.call('POST',A+'/templates',{key:'W01.followup',body:'Autre texte approuvé synthétique pour {firstName}.'});expect(draft.status).toBe(200)
    expect((await owner.call('POST',A+`/templates/W01.followup/${draft.body.version}/approve`,{})).status).toBe(200)
    await t.app.flushOutbox('e1-a');const messages=(await state()).messages.filter((m:{purpose:string})=>m.purpose.startsWith('W01'));expect(messages).toHaveLength(1);expect(messages[0].status).toBe('blocked')
  })
  it('W01 complet : accord explicite, modèle approuvé, échéance persistante et unique message shadow',async()=>{
    let p=await ready('capture1','0600000001',new Date(T0.getTime()+51*3600000).toISOString())
    expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(false)
    await allowFollowUp(p);expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(true)
    t.clock.advance(25*3600000);await t.app.runDueJobs();await t.app.runDueJobs()
    const messages=(await state()).messages.filter((m:{purpose:string})=>m.purpose.startsWith('W01'))
    expect(messages).toHaveLength(1);expect(messages[0].status).toBe('shadow')
    p=await lead();expect(p.followUp?.status).toBe('done');expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(false)
  })
  it('W01 suspendu : reprise explicite avec nouvelle échéance après contrôle des prérequis',async()=>{
    let p=await ready('capture1','0600000001',new Date(T0.getTime()+51*3600000).toISOString());await allowFollowUp(p)
    expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(true)
    const responsibility=async(value:string)=>{const s=(await owner.call('GET',A+'/onboarding')).body.profile.setup;const data=s.sections.responsibilities;data.followUp={value,status:'verified'};expect((await owner.call('PUT',A+'/profile/setup',{value:{section:'responsibilities',data,note:'Vérification synthétique',expectedVersion:s.version}})).status).toBe(200)}
    await responsibility('external');t.clock.advance(25*3600000);await t.app.runDueJobs();p=await lead();expect(p.followUp?.status).toBe('paused')
    await responsibility('novia');expect((await lead()).followUp?.status).toBe('paused');expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(true)
    p=await lead();expect(p.followUp?.generation).toBe(2)
    t.clock.advance(25*3600000);await t.app.runDueJobs()
    expect((await state()).messages.filter((m:{purpose:string;status:string})=>m.purpose.startsWith('W01')&&m.status==='shadow')).toHaveLength(1)
  })
  it('STOP après qualification et planification : annulation durable, sans reprise par nouveau consentement',async()=>{
    let p=await ready('capture1','0600000001',new Date(T0.getTime()+51*3600000).toISOString());await allowFollowUp(p)
    expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(true)
    await t.app.ingest('e1-a',pro,{type:'InboundMessageReceived',customerId:p.customerId,channel:'sms',body:'STOP',source:'pilot-test',eventId:'stop-e1',occurredAt:t.clock.now().toISOString()})
    expect((await lead()).followUp?.status).toBe('stopped')
    expect((await send({type:'ConsentChanged',customerId:p.customerId,change:{channel:'sms',purpose:'marketing',state:'granted',source:'explicit_resubscribe',proofRef:'Réinscription synthétique explicite'}})).ok).toBe(true)
    t.clock.advance(25*3600000);await t.app.runDueJobs();expect((await state()).messages.filter((m:{purpose:string})=>m.purpose.startsWith('W01'))).toHaveLength(0)
    p=await lead();expect(p.followUp?.status).toBe('stopped')
  })
  it('deux entreprises, OWNER/PRO et auteur imposé ; le mode accompagné ne donne aucun droit transversal',async()=>{
    expect((await send(capture(),employee)).ok).toBe(true);const p=await lead();expect(p.provenance).toBe('PRO_MANUAL')
    expect((await owner.call('GET',B+'/state')).status).toBe(403)
    expect((await owner.call('PUT',A+'/profile/setup',{value:{}})).status).toBe(400)
    expect((await employee.call('PUT',A+'/profile/setup',{value:{}})).status).toBe(403)
    expect((await owner.call('POST',A+'/commands',{...capture('bad'),actorRef:'user:spoof'})).status).toBe(400)
    expect((await t.db.businessTx('e1-b',c=>c.query('select * from prospects'))).rowCount).toBe(0)
  })
  it('métriques de cohorte : pas de double conversion, prestation puis preuve financière distinctes',async()=>{
    let p=await ready();expect((await move('ProspectConverted',p,{externalChecked:true})).ok).toBe(true);p=await lead()
    const metrics=async()=>prospectMetrics(await state(),new Date(T0.getTime()-1),new Date(T0.getTime()+86400000))
    expect(await metrics()).toMatchObject({received:1,qualified:1,proposed:1,converted:1,performed:0,confirmedRevenue:0})
    t.clock.advance(5*3600000);expect((await send({type:'AttendanceRecorded',appointmentId:p.appointmentId,attended:true,statusSource:'cockpit'})).ok).toBe(true)
    expect(await metrics()).toMatchObject({performed:1,confirmedRevenue:0})
    expect((await send({type:'PaymentRecorded',appointmentId:p.appointmentId,method:'declared',amount:50})).ok).toBe(true)
    expect(await metrics()).toMatchObject({converted:1,confirmedRevenue:50})
  })
  it('profil D schéma1 migré logiquement : suivi prospect inconnu, responsabilités antérieures conservées',async()=>{
    const legacy=emptySetup();legacy.schemaVersion=1;delete legacy.sections.responsibilities.followUp
    legacy.sections.responsibilities.booking={value:'novia',status:'verified'}
    const migrated=validateSetup(legacy);expect(migrated.schemaVersion).toBe(2);expect(migrated.sections.responsibilities.followUp).toEqual({value:'',status:'unknown'});expect(migrated.sections.responsibilities.booking).toEqual(legacy.sections.responsibilities.booking)
    const p=await ready();await allowFollowUp(p)
    await t.db.businessTx('e1-a',c=>c.query("update business_profiles set profile=jsonb_set(profile,'{setup}',$2::jsonb) where business_id=$1",['e1-a',JSON.stringify(legacy)]))
    expect((await owner.call('GET',A+'/onboarding')).body.profile.setup.sections.responsibilities.followUp.status).toBe('unknown')
    expect((await owner.call('PUT',A+'/profile/setup',{value:{section:'responsibilities',data:legacy.sections.responsibilities,note:'Ancien éditeur D',expectedVersion:0}})).status).toBe(200)
    expect((await owner.call('GET',A+'/onboarding')).body.profile.setup.sections.responsibilities.followUp.status).toBe('unknown')
    expect((await move('ProspectFollowUpScheduled',p)).ok).toBe(false)
  })
  it('reprise par une seconde session authentifiée et export/anonymisation incluant les nouvelles données',async()=>{
    const p=await ready();const second=device(server.base,owner.authenticator);expect((await second.login()).status).toBe(200)
    expect((await second.call('GET',A+'/state')).body.state.prospects[0].id).toBe(p.id)
    const exported=await t.app.exportCustomerData('e1-a',pro,p.customerId);expect(exported.value?.prospects).toHaveLength(1)
    await t.app.anonymizeCustomerData('e1-a',pro,p.customerId);const erased=await lead();expect(erased.anonymizedAt).toBeDefined();expect(erased.question).toBe('[contenu supprimé]');expect(erased.captures.every(c=>c.fingerprint==='[contenu supprimé]')).toBe(true)
  })
})
