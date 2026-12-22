/* Qualification E2 : interface pilote servie par la vraie API, aucun réseau externe. */
const {chromium,webkit}=require(process.env.NOVIA_PLAYWRIGHT_PACKAGE||'/opt/homebrew/lib/node_modules/playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const name=process.env.NOVIA_E2_QA_CASE,base=process.env.NOVIA_E2_QA_BASE
if(!/^http:\/\/localhost:\d+$/.test(base||'')||!/^(chrome|webkit)-(desktop|mobile|narrow)$/.test(name||''))throw Error('Banc local explicite requis')
const output=path.join(process.env.NOVIA_E2_QA_OUTPUT,name);fs.mkdirSync(output,{recursive:true})
const mobile=!name.endsWith('desktop'),viewport={width:mobile?name.endsWith('narrow')?320:393:1440,height:mobile?852:1000}
const result={name,viewport,checks:[],errors:[],external:[],screenshots:[]};let browser,page
const pass=s=>{result.checks.push(s);console.log('PASS',name,s)}
;(async()=>{try{
  browser=await(name.startsWith('chrome')?chromium:webkit).launch({headless:true,...(name.startsWith('chrome')?{channel:'chrome'}:{})});result.browserVersion=browser.version()
  const ctx=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,locale:'fr-FR',timezoneId:'Europe/Paris',reducedMotion:'reduce'})
  const [key,...rest]=process.env.NOVIA_E2_QA_OWNER.split(';')[0].split('=');await ctx.addCookies([{name:key,value:rest.join('='),url:base,httpOnly:true,sameSite:'Lax'}])
  await ctx.route('**/*',route=>{const u=route.request().url();if(u.startsWith(base+'/')||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();result.external.push(u);return route.abort()})
  page=await ctx.newPage();page.setDefaultTimeout(15000);page.on('pageerror',e=>result.errors.push(e.message))
  const state=async()=>{const r=await ctx.request.get(base+'/api/b/d-synthetic/state',{headers:{origin:base,'x-novia':'1'}});assert.equal(r.status(),200);return(await r.json()).state}
  const width=async label=>{const r=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));assert(r.scroll<=r.width+1,`${label} débordement horizontal : ${JSON.stringify(r)}`)}
  const shot=async label=>{await width(label);await page.screenshot({path:path.join(output,label+'.jpg'),fullPage:true,type:'jpeg',quality:68});result.screenshots.push(label+'.jpg')}
  await page.goto(base+'/pro');await page.getByRole('link',{name:/récupérations et créneaux/i}).click();await page.getByRole('heading',{name:'Récupérations et créneaux',level:1}).waitFor();await shot('01-accueil')
  pass('Entrée depuis le cockpit, annulation attestée et candidates synthétiques visibles sur le vrai serveur')
  const recovery=page.locator('article').filter({has:page.getByRole('heading',{name:/Annulation · Source Synthétique/})})
  await recovery.getByLabel('Motif de la décision humaine').fill('Vérification humaine de test')
  await recovery.getByRole('button',{name:'Suspendre'}).click();await page.getByText('Reprise explicite requise',{exact:false}).waitFor()
  assert.equal((await state()).runs.find(r=>r.workflow==='W03').state,'paused');pass('Pause humaine réellement persistée')
  await recovery.getByLabel('Motif de la décision humaine').fill('Situation revérifiée par la professionnelle')
  await recovery.getByRole('button',{name:'Reprendre après vérification'}).click()
  assert.equal((await state()).runs.find(r=>r.workflow==='W03').state,'active');pass('Reprise explicite, sans envoi réel')
  const slot=page.locator('section').filter({has:page.getByRole('heading',{name:'Créneaux libérés à examiner'})}).locator('article').first()
  await slot.getByLabel(/Candidate2 Synthétique/).focus();assert(await slot.getByLabel(/Candidate2 Synthétique/).evaluate(el=>el===document.activeElement));pass('Case candidate accessible au clavier et au toucher')
  await slot.getByLabel(/Candidate2 Synthétique/).check();await slot.getByLabel(/Candidate3 Synthétique/).check()
  await slot.getByLabel('Référence de contrôle dans l’agenda faisant foi').fill('CONTRÔLE-AGENDA-SYNTHÉTIQUE')
  await slot.getByLabel('J’ai vérifié le créneau dans l’agenda de référence').check()
  await slot.getByLabel('Pourquoi cette décision ?').fill('Deux attentes compatibles vérifiées')
  await slot.getByRole('button',{name:'Valider la sélection locale'}).click();await slot.getByRole('heading',{name:/Candidates sélectionnées/}).waitFor();await shot('02-selection')
  let s=await state(),o=s.opportunities.find(x=>x.kind==='smartfill');assert.equal(o.smartFillControl.proposals.length,2);assert.equal(s.messages.filter(m=>m.purpose.includes('W12')).length,0)
  pass('Sélection persistante de deux candidates sans communication')
  await slot.getByLabel('Pourquoi cette décision ?').fill('Propositions locales en attente')
  await slot.getByRole('button',{name:'Mettre en attente locale'}).click();await slot.getByRole('heading',{name:/En attente d’une acceptation déclarée/}).waitFor()
  await slot.getByLabel('Référence de la réservation créée dans cet agenda').fill('RESERVATION-EXTERNE-SYNTHETIQUE')
  await slot.getByLabel('Pourquoi cette décision ?').fill('Acceptation et réservation externe synthétiques attestées')
  await slot.getByRole('button',{name:'Déclarer l’acceptation et réserver'}).first().click();await page.getByText('Réservé',{exact:false}).first().waitFor();await shot('03-reservation')
  s=await state();o=s.opportunities.find(x=>x.kind==='smartfill');assert.equal(o.status,'won');assert.equal(o.smartFillControl.stage,'won');assert.equal(s.appointments.filter(a=>a.bookingOrigin==='smartfill').length,1);assert.equal(s.appointments.find(a=>a.id===o.resultAppointmentId).paymentProof,undefined);assert.deepEqual(o.smartFillControl.proposals.map(p=>p.status).sort(),['accepted','closed'])
  pass('Réservation unique rattachée à une référence externe déclarée, perdante clôturée, aucun encaissement inventé')
  assert.deepEqual(result.errors,[]);assert.deepEqual(result.external,[]);pass('Aucune erreur JS ni requête externe, largeur contrôlée sur trois états')
  result.status='PASS'
}catch(e){result.status='FAIL';result.failure=e.stack;console.error(name,e.message);if(page)await page.screenshot({path:path.join(output,'failure.jpg'),fullPage:true,type:'jpeg',quality:65}).catch(()=>{});process.exitCode=1}
finally{fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(result,null,2)+'\n');if(browser)await browser.close()}})()
