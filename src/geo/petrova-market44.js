import {frontage,listedBranches,movePoint} from './branches.js'

// At 26 the apartments and street-facing stores are separate OSM
// footprints. The shop wing wraps the west and south parts of the block.
// Restore only indoor snapshots from the original doors and keep each till.
export const earlierPetrovaMarket=[
  [1429,[2148.601,-647.7,'Пятёрочка','supermarket']],
  [7513,[2159.822,-644.638,'Плёс','chemist']],
  [1696,[2120.819,-874.627,'Ozon','outpost']],
  [1698,[2111.444,-849.095,'СДЭК','outpost']]
]
const anchors=[
  [1429,19131,27,3.575,'five26','08:00-22:00'],
  [7513,19131,25,2.053,'ples26','08:00-20:00'],
  [1696,15456,0,25.87,'ozon29','09:00-21:00'],
  [1698,15456,0,57.51,'cdek29','Mo-Fr 09:00-20:00; Sa-Su 10:00-18:00']
]
function label(w,d,t,key,hours,i,u){
  t.petrovaUnit=key
  if(hours)t.branchHours=hours
  if(d.petrovaShop)return
  d.petrovaShop={key,i,u}
  w.sites.petrovaMarket.push(d)
}
export function movePetrovaMarket(w,contains){
  w.sites.petrovaMarket=[]
  const wing=w.buildings[19131],host=w.buildings[12147],block=w.buildings[15456]
  if(w.sites.frontier42?.firstDoor==null||wing?.p[0]!==2156.6||wing.p[1]!==-619.4||
      host?.addr!=='улица Петрова, 26'||block?.addr!=='улица Петрова, 29')return
  Object.assign(wing,{type:'retail',addr:host.addr,petrovaArcade:true,h:5.18,roofShape:'flat'})
  for(const [id,bid,i,u,key,hours] of anchors){
    const d=w.doors[id],b=w.buildings[bid]
    const before=earlierPetrovaMarket.find(row=>row[0]===id)[1]
    if(d?.b.addr!==b.addr||d.tenants.length!==1||Math.hypot(d.x-before[0],d.z-before[1])>.004)continue
    const t=d.tenants[0]
    if(t.name!==before[2]||t.type!==before[3])continue
    const p=frontage(w,b,i,u)
    if(!p)continue
    const {x,z,nx,nz}=p,a=+(x-nx*2.35).toFixed(3),c=+(z-nz*2.35).toFixed(3)
    if(!contains(a,c,b))continue
    if(d.b!==b){
      d.b.doors.splice(d.b.doors.indexOf(d),1)
      b.doors.push(d)
    }
    movePoint(w.layers.doors,d,{x,z,nx,nz,b,estimated:true})
    movePoint(w.layers.pois,t,{x:a,z:c,building:b.id,estimated:true,savedTill:[t.x,t.z,t.name].join('|')})
    label(w,d,t,key,hours,i,u)
    if(b===block)b.petrovaGround=true
  }
  const old=w.doors[1697]
  if(old?.b===block&&old.tenants[0]?.name==='Бытовой №1')label(w,old,old.tenants[0],'hardware29',null,0,12.658)
}

const frontage29=[
  [8.082,['max29','Максавит','pharmacy','08:00-21:00']],
  [19.25,['lavash29','Лаваш и мясо','fast_food','10:00-22:00']],
  [32.02,['med29','Медведевское','alcohol','10:00-22:00']],
  [46.71,['vita29','Вита Экспресс','pharmacy','08:00-21:00']],
  [51.812,['red29','Красное&Белое','alcohol','09:00-22:05']],
  [72.95,['avo29','Авокадо','convenience','09:00-21:00'],['cloud29','Tasty Cloud','tobacco','09:00-21:00']],
  [87.63,['wb29','Wildberries','outpost','08:00-22:00']],
  [93.816,['house29','Дома плюс','company','Mo-Fr 09:00-18:00'],['fav29','Фаворит','company','Mo-Fr 09:00-18:00']]
]
export function morePetrovaVenues(w,contains){
  const venues=[]
  if(!w.sites.petrovaMarket?.length||w.doors.length<8137)return venues
  function add(bid,i,u,...list){
    const b=w.buildings[bid]
    let d
    for(const [unit,name,type,hours] of list){
      const row=u==null||d?[bid,b.addr,d?.id??i]:[bid,b.addr,i,u]
      const [t]=listedBranches(w,contains,[[name,type,'petrova44',[row]]])
      if(!t)continue
      venues.push(t)
      d??=u==null?w.doors[i]:w.doors.at(-1)
      label(w,d,t,unit,hours,i,u)
    }
  }
  add(12147,26,5.812,['stroy26','СтройЛавка','hardware','Mo-Fr 08:30-19:30; Sa-Su 08:30-19:00'])
  add(19131,1429,null,['time26','Time Smoke','tobacco','09:00-21:00'],['post26','5Post','outpost','08:00-22:00'])
  for(const [u,...list] of frontage29)add(15456,0,u,...list)
  add(15456,1697,null,['smoke29','Smoke Line','tobacco','10:00-22:00'])
  add(15456,1696,null,['language29','Студия английского языка на 5','language_school','09:00-20:30'])
  return venues
}

export function marketSteps(w,steps){
  for(const d of w.sites.petrovaMarket||[]){
    const k=d.petrovaShop.key
    if(k==='five26')steps(d,1.598,4.474,2.998,1.415,9,d)
    if(k==='ples26')steps(d,1.054,3.176,1.195,1.16,7,d)
    if(k==='stroy26')steps(d,1.07,3.174,1.119,1.157,7,d)
  }
}
