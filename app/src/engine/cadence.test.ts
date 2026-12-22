import { describe,expect,it } from 'vitest'
import { demoProfile } from '../demo/config/profile'
import { emptySetup,COMMUNICATIONS } from '../config/setup'
import { parseWall } from '../core/time'
import { emptyState } from './model'
import { marketingBlock } from './cadence'
import type { Customer,WorkflowRun } from '../core/types'

const T0=parseWall('2026-12-01T10:00:00','Europe/Paris')
const profile=JSON.parse(JSON.stringify(demoProfile),(k,v)=>k==='status'&&['demo','unknown'].includes(v)?'verified':v) as typeof demoProfile
profile.setup={...emptySetup(),sections:{...emptySetup().sections,responsibilities:Object.fromEntries(COMMUNICATIONS.map(([key])=>[key,{value:'novia',status:'verified'}]))}}
profile.templates['W01.followup']={value:'Bonjour {firstName}, {business}.',status:'verified'}
const customer:Customer={id:'c1',businessId:'e2-cadence',firstName:'Synthétique',lastName:'QA',phone:'0600000001',email:'',source:'manual',createdAt:T0.toISOString(),lifecycle:'prospect',consent:{transactional:true,marketing:true},optOut:false,consents:[{id:'k1',at:T0.toISOString(),channel:'sms',purpose:'marketing',state:'granted',source:'pro_declared',proofRef:'Accord synthétique explicite'}],humanTakeover:false,lastActivityAt:T0.toISOString()}
const run=(id:string,workflow:WorkflowRun['workflow']):WorkflowRun=>({id,businessId:'e2-cadence',workflow,customerId:'c1',state:'active',step:'wait',messagesSent:0,startedAt:T0.toISOString(),actions:[]})
const state=()=>({...emptyState('e2-cadence',profile.defaultSettings),customers:[customer]})

describe('E2 : cadence marketing partagée',()=>{
  it('W03/W04 priment sur W01, W12 attend tous les suivis, W02 reste distinct',()=>{
    const s=state();s.runs=[run('w01','W01')]
    expect(marketingBlock(s,profile,'c1','W03',T0,false,undefined,'w03')).toBeUndefined()
    expect(marketingBlock(s,profile,'c1','W12',T0,false)).toMatch(/prioritaire/)
    s.runs.push(run('w03','W03'))
    expect(marketingBlock(s,profile,'c1','W01',T0,false,undefined,'w01')).toMatch(/récupération prioritaire/)
  })
  it('une décision W03 dans les 24 h bloque W01 et W12, sans compter W02',()=>{
    const s=state();s.messages=[{id:'m1',at:T0.toISOString(),to:'synthétique',customerId:'c1',channel:'sms',purpose:'W02 · confirmation',body:'Test',status:'shadow'}]
    expect(marketingBlock(s,profile,'c1','W12',new Date(T0.getTime()+3600000),false)).toBeUndefined()
    s.messages.push({id:'m2',at:T0.toISOString(),to:'synthétique',customerId:'c1',channel:'sms',purpose:'W03 · récupération',body:'Test',status:'shadow'})
    expect(marketingBlock(s,profile,'c1','W12',new Date(T0.getTime()+3600000),false)).toMatch(/Plafond partagé/)
    expect(marketingBlock(s,profile,'c1','W03',new Date(T0.getTime()+25*3600000),false)).toBeUndefined()
  })
  it('STOP, preuve absente et reprise humaine bloquent toute initiative',()=>{
    const s=state();s.customers=[{...customer,optOut:true}]
    expect(marketingBlock(s,profile,'c1','W12',T0,false)).toBeDefined()
    s.customers=[{...customer,consents:[{...customer.consents[0],proofRef:''}]}]
    expect(marketingBlock(s,profile,'c1','W03',T0,false)).toMatch(/preuve/)
    s.customers=[{...customer,humanTakeover:true}]
    expect(marketingBlock(s,profile,'c1','W01',T0,false)).toBeDefined()
  })
})
