/** E2 : six navigateurs et tailles, vraie API/auth/PostgreSQL et données synthétiques. */
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { startSetupQa } from './host'

describe('E2 : interfaces récupération et créneaux',()=>{
  for(const name of ['chrome-desktop','chrome-mobile','chrome-narrow','webkit-desktop','webkit-mobile','webkit-narrow']) it(name,async()=>{
    const host=await startSetupQa({verified:true,currentTime:true})
    try{
      const {t}=host,B='d-synthetic',time=t.clock.now(),slot=new Date(time.getTime()+7*86400000).toISOString()
      const send=async(body:Parameters<typeof t.app.command>[2])=>{const r=(await t.app.command(B,{type:'user',id:'qa-owner'},body,{},'OWNER_MANUAL')).value;if(!r.ok)throw Error(r.error);return r.value}
      const a=await send({type:'BookingCreated',serviceId:'pose',start:slot,contact:{firstName:'Source',lastName:'Synthétique',phone:'0600000001',email:''},leadSource:'manual',origin:'pro',marketingConsent:{granted:true,proofRef:'Accord de test explicite'}}) as {id:string}
      await send({type:'BookingCancelled',appointmentId:a.id,statusSource:'cockpit'})
      for(const n of [2,3]){
        const p=await send({type:'ProspectCaptured',requestKey:`e2-browser-${n}`,contact:{firstName:`Candidate${n}`,lastName:'Synthétique',phone:`060000000${n}`,email:''},leadSource:'phone',channel:'phone',sourceRef:`Source de test ${n}`,serviceId:'pose',question:'Attente déclarée',constraints:'',missing:[],reason:'Saisie synthétique'}) as {customerId:string}
        await send({type:'ConsentChanged',customerId:p.customerId,change:{channel:'sms',purpose:'marketing',state:'granted',source:'pro_declared',proofRef:`Accord de test ${n}`}})
        await send({type:'WaitlistJoined',customerId:p.customerId,serviceId:'pose',days:[],periods:[]})
      }
      const code=await new Promise<number|null>((done,reject)=>{
        const child=spawn(process.execPath,['scripts/qualify-lot-e2.cjs'],{env:{...process.env,NOVIA_E2_QA_CASE:name,NOVIA_E2_QA_BASE:host.base,NOVIA_E2_QA_OWNER:host.owner.cookie,NOVIA_E2_QA_OUTPUT:resolve(process.env.NOVIA_E2_QA_OUTPUT||'qa/lot-e2/browser')},stdio:['ignore','inherit','inherit']})
        child.on('exit',done);child.on('error',reject)
      });expect(code).toBe(0)
    } finally {await host.close()}
  },180000)
})
