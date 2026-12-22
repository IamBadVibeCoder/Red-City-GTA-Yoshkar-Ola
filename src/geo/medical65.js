import {indexNumberedHomes} from './medvedevo-homes41.js'
import {installRetail} from './retail47.js'
import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'

// Fairly regular spacing, but the last staircase is closer to its neighbour.
// Distances use the entrance axes projected onto the north wall of the OSM
// outline, measured from its east end.
export const medicalPorches=[[1,9.789,7077],[1,30.193,7078],[1,50.619,7079],[1,71.023,7080],[1,90.876,7081]]
export const formerMedical=[
  [2180,[4709.834,-744.104,'Ozon','outpost']],
  [7518,[4724.522699,-743.531625,'Плёс','chemist']]
]
const addr='Медицинская улица, 11'
const units=[
  [2180,'market',3,90.36,[['Ozon','09:00-21:00'],['Магнит','08:00-22:00','supermarket']]],
  [7518,'ples',3,29.738,[['Плёс','08:00-20:00']]],
  [0,'yola',3,9.535,[['Йола-маркет','08:00-13:00,13:30-20:00','convenience'],['Сернурский сырзавод','08:00-13:00,13:30-20:00','dairy']]],
  [0,'pharmacy',3,40.077,[['Здравсити','09:00-21:00','pharmacy']]]
]
export function medical65(w,contains){
  const b=w.buildings[29860],beer=w.doors[9247],out=[]
  if(b?.addr!==addr||beer?.b!==b||w.sites.medical65||w.doors.length!==9304)return out
  const site=w.sites.medical65={first:w.doors.length,doors:[],earlier:[]}
  indexNumberedHomes(w,{first:site.first,profiles:[[29860,addr,9,2,medicalPorches]]},'medical65')
  installRetail(w,b,units,contains,out,'medical65',Object.fromEntries(formerMedical),[])
  if(!b.medical65)return out
  site.beer=beer
  for(const d of site.doors)for(const t of d.tenants){
    if(t.medical65==='market'&&t.name==='Ozon')t.marketUnit65='ozon'
    if(t.name==='Здравсити')t.searchAlias='Здравсити аптека'
  }
  // Common sidewalk in front of the five recessed doorways.
  const e=edge(b.p,3)
  const pad=(points,material)=>courtApron(w,{p:points.flatMap(([u,d])=>{
    const {x,z}=e.point(u,d)
    return [x,z]
  }),material,access:false})
  pad([[-.7,-.02],[105.52,-.02],[105.61,3.8],[101,4.14],[1,3.92],[-.7,3.02]],'stone')
  pad([[-.4,3.02],[105.66,3.53],[108,14.61],[104,17.42],[-.7,16.17],[-2.5,14.33],[-2.5,4.73]],'tar')
  return out
}
export function medicalSteps(w,steps){
  for(const d of w.sites.medical65?.doors||[]){
    const key=d.medical65.key,main=key==='market'
    steps(d,1.27,1.943,main?1.688:1.168,.238,2,d,false)
  }
}
