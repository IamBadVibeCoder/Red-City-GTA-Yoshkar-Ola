import {edge} from './blocks.js'
import {lay} from './walk.js'
import {installRetail} from './retail47.js'

// The forecourt beside the northeast porch of 80А continues behind the
// block. Move both ends of this alley and the short link to the footpath.
export const remLanes65=[
  [[18183,4207],3528.2,-400.2,3530.02,-401.84],
  [[18183,1285],3512.7,-417.3,3514.52,-418.94],
  [[18183,18307],3511,-419.1,3512.62,-420.57]
]

const previous={
  208:[3494.645,-377.524],209:[3509.24,-390.685],210:[3488.354,-389.681],
  1601:[3626.473,-387.082],7455:[3432.9364,-320.4768],7465:[3436.61657,-351.37948]
}
const renamed=[[7465,'Парикмахерская','Лидер','hairdresser']]
const market='Mo-Sa 08:00-13:00,13:30-20:00; Su 08:00-13:00,13:30-19:30'
const units=[
  [359,'улица Карла Либкнехта, 80А',[
    [208,'hall',0,18.95,[
      ['Ремзаводский'],['Семол',market],['Йола-маркет',market],
      ['1000 Мелочей','Mo-Fr 08:00-19:30; Sa-Su 08:00-19:00','variety_store'],
      ['Магазин канцтоваров и игрушек','Mo-Fr 10:00-19:00; Sa-Su 10:00-18:00','stationery'],
      ['Магазин косметики','09:00-19:00','cosmetics']
    ]],
    [0,'titan',0,26.52,[['Титан','09:00-21:00','electronics']]],
    [0,'cloud',0,30.52,[['Tasty Cloud','10:00-23:00','tobacco']]],
    [0,'bread',0,35.66,[['Настоящая пекарня','07:00-20:00','bakery']]],
    // The pair of map markers is reversed relative to the photographed signs.
    [0,'king',0,41.31,[['King Smoke','10:00-22:00','tobacco']]],
    [0,'texas',0,46.08,[['Техас','08:00-20:00','tobacco']]],
    [209,'vita',0,50.57,[['Вита Экспресс','08:00-21:00']]],
    [0,'april',0,56.41,[['Апрель','08:00-20:00','pharmacy']]],
    [0,'pickup',1,7.64,[['Wildberries','09:00-21:00','outpost'],['Яндекс Маркет','09:00-21:00','outpost']]],
    [210,'ozon',3,6.52,[['Ozon','09:00-21:00']]]
  ]],
  [360,'улица Карла Либкнехта, 76А',[
    [0,'magnit',0,33.74,[['Магнит','08:00-22:00','supermarket']]],
    [0,'service',0,41.5,[['Домоуправление № 18','Mo-Fr 08:00-12:00,13:00-17:00','office']]],
    [0,'rear',2,15.59,[['Wildberries','10:00-21:00','outpost']]]
  ]],
  [13276,'улица Карла Либкнехта, 57',[
    [1601,'five',2,5.33,[['Пятёрочка','09:00-22:00'],['5Post','09:00-22:00','outpost'],['Time Smoke','09:00-21:00','tobacco']]]
  ]],
  [11014,'улица Добролюбова, 83',[
    [7455,'pawn',10,2.12,[['Экспресс Ломбард','08:30-21:00']]],
    [7465,'stylist',4,12.58,[['Лидер','10:00-18:00']]]
  ]]
]

// Existing doors are relocated in the same batch, including two now on the
// opposite wall. Leave the stairwells and the previous beer shop in place.
function measured(w,b,i,u){
  const e=edge(b.p,i)
  if(u<1.6||u>e.length-1.6)return
  const d={id:w.doors.length,...e.point(u),nx:e.nx,nz:e.nz,b,estimated:true,tenants:[]}
  if(b.doors.some(o=>!previous[o.id]&&Math.hypot(d.x-o.x,d.z-o.z)<2.13))return
  for(const distance of [.924,1.74,2,2.966]){
    const p=e.point(u,distance)
    if(w.blocked(p.x,p.z,.514))return
  }
  if(lay(w,d))return d
}

export function remzavod65(w,contains){
  const out=[]
  if(!w.sites?.saturn64||w.sites.remzavod65)return out
  w.sites.remzavod65={doors:[],earlier:[],first:w.doors.length}
  for(const [id,addr,rows]of units){
    const b=w.buildings[id]
    if(b?.addr!==addr)continue
    installRetail(w,b,rows,contains,out,'remzavod65',previous,renamed,measured)
  }
  return out
}

// start of stair flight, steps, half width, handrail. The yard pickup
// next to stair 1 has a continuation of its landing, not a second railing.
const flights={
  hall:[1.235,2,2.067],titan:[1.036,2,1.016],cloud:[1.04,2,.981],bread:[1.078,2,1.094],
  king:[1.035,2,1.034],texas:[1.04,2,1.051],vita:[1.037,2,1.256],april:[1.112,2,1.267],
  pickup:[1.049,3,1.216],ozon:[.937,1,1.214,false],magnit:[1.327,2,1.973],
  service:[1.12,2,1.282],rear:[1.04,2,1.097,false],five:[1.346,4,1.818],
  pawn:[1.056,4,1.125],stylist:[1.051,5,1.226]
}
export function remSteps65(w,steps){
  for(const d of w.sites.remzavod65?.doors||[]){
    const [start,count,half,rail]=flights[d.remzavod65.key]
    steps(d,start,start+.268*count,half,.144*count,count,d,rail)
  }
}
