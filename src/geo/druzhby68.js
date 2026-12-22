import {movePoint} from './branches.js'
import {edge} from './blocks.js'
import {installRetail} from './retail47.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'
import {courtApron} from './court-aprons.js'

const former={
  128:[-1990.937,-2018.115],129:[-2000.06,-2016.786],
  130:[-1980.807,-2019.591],131:[-2020.466,-2008.429]
}
const renamed=[
  [128,'Алко-сервис','Звениговский','alcohol','butcher'],
  [129,'Палитра','Мультикон','convenience','houseware'],
  [130,'Heolt','Гармония','lighting','hairdresser']
]
const units=[
  [128,'zven',6,2.61,[['Звениговский','08:00-20:00'],['Хозмагия','08:00-18:00','garden_centre']]],
  [129,'multi',6,5.55,[['Мультикон','Mo-Fr 09:00-17:00']]],
  [130,'hair',2,10.75,[['Гармония','Mo-Fr 08:00-19:30; Sa 08:00-17:00; Su 09:00-15:00']]],
  [131,'bristol',8,18.86,[['Бристоль','08:00-22:00']]]
]

// Extend the existing single-storey frontage under the two western bays.
// Leave a real open recess at street level between its two masonry returns.
// The outer extents, upper flats, walls of the courtyard and cell index stay put.
export function frontage68(p){
  const front=edge(p,4),corner=edge(p,6)
  return [...p.slice(0,10),...[front.point(22.48),front.point(22.48,-2.98),
    front.point(29.59,-2.98),front.point(29.59),front.point(50.61),
    corner.point(14.55)].flatMap(({x,z})=>[x,z]),...p.slice(-2)]
}
function paved(w,e,uv,material='stone'){
  return courtApron(w,{p:uv.flatMap(([u,v])=>{
    const a=e.point(u,v)
    return [a.x,a.z]
  }),material,access:false})
}
export function druzhby68(w,contains,box){
  const b=w.buildings[166],out=[]
  if(!w.sites.remzavod65||w.sites.druzhby68||b?.addr!=='улица Дружбы, 81А'||
    b.p.length!==16||b.parts?.length!==1||!units.every(([id])=>w.doors[id]?.b===b))return out
  const site=w.sites.druzhby68={first:w.doors.length,doors:[],earlier:[]}
  const formerPlan=b.p
  b.p=frontage68(formerPlan)
  installRetail(w,b,units,contains,out,'druzhby68',former,renamed)
  if(site.doors.length!==units.length){
    b.p=formerPlan
    delete w.sites.druzhby68
    return out
  }
  b.druzhby68={formerPlan}
  // Do not carry the full height of the flats across the lower shop roof.
  // Both outlines meet on the actual rear wall of the one-storey frontage.
  const tower=[...b.p.slice(0,8),...b.p.slice(-4)],shops=b.p.slice(6,22)
  const low=d=>d.druzhby68&&d.druzhby68.key!=='hair'
  const volume=(p,top,levels,doors,porches)=>({...b,...box(p),p,h:top,levels,doors,porches,
    parts:undefined,roofShape:'flat',roofHeight:0})
  b.volumes=[
    volume(tower,b.h,b.levels,b.doors.filter(d=>!low(d)),b.porches),
    volume(shops,3.108,1,b.doors.filter(low),[])
  ]
  b.wingHeights=b.volumes[1].h
  // The original generic retail pins landed in the cut-out. Relocate them
  // inside the actual shops, preserving even the unchanged Bristol cashbox.
  for(const d of site.doors){
    const t=d.tenants[0]
    t.savedTill??=[t.x,t.z,t.name].join('|')
    movePoint(w.layers.pois,t,{x:d.x-d.nx*2.08,z:d.z-d.nz*2.08})
  }
  const back=edge(b.p,0)
  for(const [j,id] of [2571,2572,2573].entries()){
    const d=w.doors[id],p=d.porch
    const u=(p.x-back.x)*Math.cos(back.angle)+(p.z-back.z)*Math.sin(back.angle)
    if(d.b===b&&Number(p.ref)===j+1)placeNumberedPorch(w,b,0,u,j+1,id,2,'druzhby68')
  }
  const front=edge(b.p,4)
  const p=b.p.slice(10,18)
  const canopy={...box(p),p,base:2.81,h:3.47}
  w.layers.ceilings.insert(canopy,canopy.left,canopy.top,canopy.right,canopy.bottom,5)
  b.druzhby68.canopy=canopy
  paved(w,front,[[22.48,-2.97],[29.59,-2.97],[29.59,0],[22.48,0]])
  paved(w,front,[[21.44,0],[30.92,0],[31.16,9.96],[21.03,9.81]],'tar')
  paved(w,front,[[46.8,0],[50.89,0],[50.88,10.59],[46.74,10.37]],'tar')
  paved(w,front,[[2.6,.41],[21.45,.42],[21.44,2.16],[2.65,2.2]])
  paved(w,front,[[.68,1.98],[46.88,1.99],[46.9,3.54],[.52,3.56]])
  paved(w,edge(b.p,2),[[9.18,0],[12.35,0],[12.35,8.9],[9.15,8.89]],'tar')
  westCourts(w,site)
  const station=w.buildings[30096]
  if(station?.addr==='улица Дружбы, 88'&&w.doors[2363]?.b===station){
    installRetail(w,station,[[2363,'tatneft',3,1.836,[
      ['Татнефть','24/7'],['Смешанные товары','24/7','convenience']
    ]]],contains,out,'druzhby68',{2363:[-2104.503,-2060.676]},[])
    if(station.druzhby68)station.druzhby68={fuel:true}
  }
  const church=w.buildings[11967],name='Церковь «Примирение»'
  if(church?.addr==='улица Дружбы, 90'&&w.doors[1419]?.b===church){
    installRetail(w,church,[[1419,'church',4,3.01,[
      [name,'Th 13:00-16:00; Sa 17:00-19:00; Su 09:00-19:00']
    ]]],contains,out,'druzhby68',{1419:[-2009.743,-2096.914]},
      [[1419,'Евангельская Церковь"Примирение"',name,'place_of_worship','place_of_worship']])
    if(church.druzhby68){
      church.druzhby68={church:true}
      const f=edge(church.p,4)
      paved(w,f,[[1.25,0],[4.77,0],[4.11,9.52],[1.84,9.52]])
      paved(w,f,[[2.36,8.48],[3.25,10.36],[-6.06,10.61],[-6.15,8.72]])
    }
  }
  return out
}
function westCourts(w,site){
  site.stairs=[]
  // Both sources agree on the count and entry numbering. The first
  // entrance of No. 79 was pinned to the perpendicular return.
  for(const [id,bid,i,u,no] of [
    [2704,11843,3,21.08,1],[2533,27,3,4.92,1],[2534,27,5,10.39,2],
    [2535,27,5,24.25,3],[2536,27,5,37.66,4],[2537,27,5,53.79,5],
    [2538,27,7,6.17,6],[2539,27,9,1.71,7]
  ]){
    const d=w.doors[id],b=w.buildings[bid]
    if(!b||d?.b!==b||!d.porch||d.porch.stairNo||d.porch.ref&&Number(d.porch.ref)!==no)continue
    const p=d.porch,f=edge(b.p,i)
    if(bid===27)p.estimated=true
    const at=p.estimated?u:(p.x-f.x)*f.nz-(p.z-f.z)*f.nx
    placeNumberedPorch(w,b,i,at,no,id,2,'druzhby68')
    if(bid===27)delete p.estimated
    site.stairs.push(id)
  }
}
export function druzhbySteps68(w,steps){
  for(const d of w.sites.druzhby68?.doors||[]){
    const key=d.druzhby68.key
    if(key==='bristol')steps(d,.92,1.51,1.18,.27,2,d,false)
    if(key==='hair')steps(d,.74,1.08,.94,.13,1,d,false)
    if(key==='church')steps(d,1.214,3.782,1.698,1.363,9,d)
  }
}
