import {indexNumberedHomes} from './medvedevo-homes41.js'
import {installRetail} from './retail47.js'
import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'

const entrances=[
  [6313,'бульвар Чавайна, 21',9,3,[[3,38.545,5564,4],[3,10.284,5563]]]
]
// Both staircases face the boulevard, on either side of the curved window bay.
const food=[
  [1604,'ram',3,1.993,[['Барашек','Mo-Th,Su 11:00-21:00; Fr-Sa 11:00-22:00']]],
  [1605,'dodo',8,2.079,[['Додо Пицца','09:00-23:00']]]
]
const previous={1604:[1345.241,279.881],1605:[1330.023,274.212]}

export function chavayna76(w,contains){
  const first=w.doors.length,b=w.buildings[13302],long=w.buildings[6314]
  if(!w.sites.orayaEast75||w.sites.chavayna76||long?.addr!=='бульвар Чавайна, 23'||
    long.porches?.length!==6||b?.addr!=='бульвар Чавайна, 23А')return []
  indexNumberedHomes(w,{first,profiles:entrances},'chavayna76')
  const home=w.buildings[6313]
  if(home.suburbHome!=='chavayna76')return []
  for(const block of [home,long])Object.assign(block,{type:'apartments',structure:'panel',chavayna76:true})
  const site=w.sites.chavayna76={first,doors:[],earlier:[],paving:[]},out=[]
  installRetail(w,b,food,contains,out,'chavayna76',previous,[])
  if(!b.chavayna76)return out
  for(const [,,i]of food){
    const e=edge(b.p,i)
    const p=[e.point(.026),e.point(e.length-.026),e.point(e.length-.026,5.73),e.point(.026,5.73)]
    site.paving.push(courtApron(w,{p:p.flatMap(p=>[p.x,p.z]),material:'stone',access:false}))
  }
  return out
}

export function chavaynaSteps76(w,steps){
  if(!w.sites.chavayna76)return
  for(const d of w.sites.chavayna76.doors)steps(d,1.411,2.853,1.414,.782,5,d)
}

export function chavaynaBays76(w){
  if(!w.sites.orayaParking75||w.sites.chavaynaBays76||w.buildings[6314]?.addr!=='бульвар Чавайна, 23')return []
  const site=w.sites.chavaynaBays76={first:w.parking.length,count:0,areas:[]},out=[]
  for(const [id,u,n]of [[6381,18.742,6],[6381,37.577,2],[6381,51.532,3],[6381,70.851,8],[6384,16.33,6]]){
    const s=w.segments[id],angle=Math.atan2(s.dz,s.dx)
    s.pavedPocket=true
    const at=(t,a)=>[s.a.x+t*s.dx-a*s.dz,s.a.z+t*s.dz+a*s.dx]
    const [x,z]=at(u,5.291)
    out.push([-6314,x,z,angle,n,true,'unmarked',.82])
    const r=1.42*n+.172
    const p=[at(u-r,1.694),at(u+r,1.694),at(u+r,8.314),at(u-r,8.314)].flat()
    site.count+=n
    site.areas.push(courtApron(w,{p,material:'tar',kerbs:[1,3],access:false}))
  }
  return out
}
