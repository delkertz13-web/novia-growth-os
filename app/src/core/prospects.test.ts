import { describe, expect, it } from 'vitest'
import { prospectQualification, prospectSlots } from './prospects'
import { createPilotProfile } from '../pilot/profile'
import { emptyState } from '../engine/model'
import { parseWall } from './time'

const v=<T,>(value:T)=>({value,status:'verified' as const})
const make=()=>{const p=createPilotProfile('synthetic','Europe/Paris');p.identity.timezone=v('Europe/Paris');p.identity.openingHours=v({2:{open:'09:00',close:'19:00'}});p.schedule.authority=v('novia');p.breaks=v([{weekday:2,start:'12:00',end:'13:00'}]);p.booking=v({minNoticeHours:2,maxAdvanceDays:1,slotStepMin:30,bufferMin:15});p.services={status:'verified',items:[{id:'a',name:'Prestation synthétique',description:'',durationMin:60,price:50,deposit:0,category:'pose',returnRecommendedAfterDays:21,active:true,bookableOnline:true,coverImageId:''}]};return p}
const now=parseWall('2026-12-01T10:00:00','Europe/Paris')
describe('E1 : qualification et disponibilité sans information inventée',()=>{
  it('respecte délai, pauses, battement et fermeture via les contrats de disponibilité existants',()=>{
    const p=make(),s=emptyState(p.businessId,p.defaultSettings)
    const slots=prospectSlots(s,p,'a',now,now).map(d=>d.toISOString())
    expect(slots).not.toContain(parseWall('2026-12-01T11:00:00','Europe/Paris').toISOString())
    expect(slots).not.toContain(parseWall('2026-12-01T12:00:00','Europe/Paris').toISOString())
    expect(slots).toContain(parseWall('2026-12-01T13:00:00','Europe/Paris').toISOString())
    expect(slots).not.toContain(parseWall('2026-12-01T18:00:00','Europe/Paris').toISOString())
    expect(prospectSlots(s,p,'a',parseWall('2026-12-08T10:00:00','Europe/Paris'),now)).toEqual([])
  })
  it('agenda externe ou prestations estimées ne produisent aucun créneau NOVIA',()=>{
    const p=make(),s=emptyState(p.businessId,p.defaultSettings)
    p.schedule.authority=v('planity');expect(prospectSlots(s,p,'a',now,now)).toEqual([])
    p.schedule.authority=v('novia');p.services.status='estimated';expect(prospectSlots(s,p,'a',now,now)).toEqual([])
  })
  it('une FAQ approuvée ne masque pas un prix estimé ; le sensible reste prioritaire',()=>{
    const p=make();p.approvedAnswers=v([{id:'prix',topic:'Prix',keywords:['prix'],answer:'Réponse synthétique approuvée'}])
    const request={serviceId:'a',question:'Quel prix ?',missing:[]}
    expect(prospectQualification(request,p).answer).toBe('Réponse synthétique approuvée')
    p.services.status='estimated';expect(prospectQualification(request,p).answer).toBeUndefined()
    p.services.status='verified';expect(prospectQualification({...request,question:'Prix pour une allergie ?'},p).answer).toBeUndefined()
  })
})
