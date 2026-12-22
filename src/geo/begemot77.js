import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {installRetail} from './retail47.js'

const kids='Mo-Sa 10:00-20:00; Su 10:00-18:00'
const west=[
  ['Бегемот',kids],
  ['Фитнеслайн','Mo-Fr 08:00-21:30; Sa 09:00-20:00; Su 09:00-19:00','fitness_centre',3],
  ['T. Twice','Mo-Fr 16:00-21:00; Sa-Su 12:00-20:00','dance',3],
  ['Виталий Классик · Классная мода',kids,'clothes',2]
]
const centre=[
  ['Пятёрочка','08:00-22:00','supermarket',1],
  ['Орби','Mo-Sa 10:00-19:30; Su 10:00-18:00','clothes',2],
  ['Полли','Mo-Fr 10:00-20:00; Sa-Su 10:00-18:00','clothes',2],
  ['Винтаж',kids,'clothes',2],
  ['Тутпромнут','Mo-Fr 10:00-21:00','massage',3],
  ['Праздник Проказник','Mo-Sa 10:00-19:00; Su 10:00-18:00','gift',2]
]
const east=[
  ['Fix Price','09:00-21:00',null,2],
  ['Ozon','08:00-20:00',null,1],
  ['Лунтик',kids,'clothes',2],
  ['Топ-топ',kids,'shoes',2],
  ['Хоттабыч','09:00-20:00','dry_cleaning',1],
  ['Экстрим Кот','10:00-21:00','sports_centre',3]
]
const rows=[[2412,'centre',4,2.273,centre],[2413,'east',8,2.146,east],[2414,'west',2,1.995,west]]
const previous={2412:[1232.649,368.722],2413:[1267.114,373.071],2414:[1239.829,351.509]}

export function begemot77(w,contains){
  const b=w.buildings[30242]
  if(!w.sites.chavayna77||w.sites.begemot77||b?.addr!=='улица Эшкинина, 14'||b.name!=='Бегемот')return []
  const out=[],site=w.sites.begemot77={first:w.doors.length,earlier:[],doors:[]}
  installRetail(w,b,rows,contains,out,'begemot77',previous,[[2414,'Бегемот','Бегемот','toys','mall']])
  if(!b.begemot77)return []
  Object.assign(b,{h:10.948,levels:3,roofShape:'flat',structure:'brick'})
  // Carry the tile paving from the fronts of both colour blocks
  // across all three landings to the continuous street footway.
  const e=edge(b.p,2)
  const p=[[-1.95,1.159],[0,0],[19.991,0],[20.026,-2.116],[24.623,-2.116],
    [24.662,.496],[46.737,.513],[46.751,-3.882],[51.814,-3.861],[53.954,-2.417],
    [54.547,8.782],[-3.187,8.661]]
  site.paving=courtApron(w,{p:p.flatMap(([u,d])=>{const q=e.point(u,d);return [q.x,q.z]}),material:'stone',access:false})
  for(const d of site.doors){
    const units=rows.find(([id])=>id===d.id)[4]
    for(const t of d.tenants){
      const unit=units.find(([n])=>n===t.name)
      if(unit?.[3])t.level=unit[3]
      t.addr??=b.addr
    }
    d.tenants.sort((a,b)=>units.findIndex(([n])=>n===a.name)-units.findIndex(([n])=>n===b.name))
  }
  return out
}

export function shoppingSteps77(w,steps){
  if(!w.buildings[30242]?.begemot77)return
  const west=w.doors[2414],east=w.doors[2413],centre=w.doors[2412]
  steps(west,1.193,2.543,1.763,.728,5,west,false)
  // The door is recessed by two metres. The ramp reaches the
  // side of the upper landing, not the first riser.
  const at=steps(centre,3.892,5.235,1.876,.753,5,centre,false)
  const ramp={...at(-1.862,3.035),nx:-centre.nz,nz:centre.nx}
  steps(ramp,.479,9.814,.736,.753,0,ramp)
  centre.sideRamp77=ramp.stairs
  const s=centre.stairs
  for(const k of [-1,1]){
    const from=k===1?0:s.start
    const a=at(k*s.half,from),b=at(k*s.half,s.depth)
    const line={a,b,dx:s.nx,dz:s.nz,len:s.depth-from}
    w.layers.fixed.insert({s:line,r:.045,thinRail:s},a.x,a.z,b.x,b.z,2.5)
  }
  steps(east,1.066,2.276,1.538,.738,5,east)
}
