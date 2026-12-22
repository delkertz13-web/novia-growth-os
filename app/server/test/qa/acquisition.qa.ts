/** Qualification E1 supplémentaire, sur la vraie API/auth/PostgreSQL ; six contextes séquentiels. */
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { startSetupQa } from './host'

describe('E1 : interfaces acquisition et conversion',()=>{
  for(const name of ['chrome-desktop','chrome-mobile','chrome-narrow','webkit-desktop','webkit-mobile','webkit-narrow']) it(name,async()=>{
    const host=await startSetupQa({verified:true,currentTime:true})
    try{
      const code=await new Promise<number|null>((done,reject)=>{
        const child=spawn(process.execPath,['scripts/qualify-lot-e1.cjs'],{env:{...process.env,NOVIA_E1_QA_CASE:name,NOVIA_E1_QA_BASE:host.base,NOVIA_E1_QA_OWNER:host.owner.cookie,NOVIA_E1_QA_PRO:host.pro.cookie,NOVIA_E1_QA_OUTPUT:resolve(process.env.NOVIA_E1_QA_OUTPUT||'qa/lot-e1/browser-attempt1')},stdio:['ignore','inherit','inherit']})
        child.on('exit',done);child.on('error',reject)
      });expect(code).toBe(0)
    } finally {await host.close()}
  },180000)
})
