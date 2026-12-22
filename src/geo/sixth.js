import {listedBranches} from './branches.js'
import {edge,residential} from './blocks.js'
import {aperture} from './soviet.js'
import {clearanceTools,localFrame} from './civic-square.js'

// Public business cards and street photographs are listed in docs/sixth.md.
// A directory confirms a building. The individual shop positions are estimates.
const roster=[
  [75,106,'Ленинский проспект, 41',[
    ['ВкусВилл','supermarket']
  ]],
  [23,32,'Красноармейская улица, 113',[
    ['Идиллия','curtain',2],['Арон','clothes',2]
  ]],
  [349,696,'Первомайская улица, 115Б',[
    ['Срочный ремонт обуви','shoe_repair'],['Вуаля','curtain']
  ]],
  [400,782,'улица Пушкина, 34А',[
    ['Мастер образа','beauty',-1],['Faberlic','cosmetics']
  ]],
  [1087,7850,'Красноармейская улица, 45А',[
    ['Народная столовая','cafe',-1],['Максавит','pharmacy'],['Цирюльник','hairdresser',2]
  ]],
  [1521,12889,'Транспортная улица, 21А',[
    ['Хозтовары','hardware'],['Кафетерий','cafe'],['Продукты','convenience'],
    ['Бытовая химия','chemist',2],['Парикмахерская','hairdresser',2],['Трикотаж','clothes',2]
  ]],
  [1946,23532,'улица Йывана Кырли, 21Б',[
    ['Юничел','shoes'],['1000 мелочей','hardware'],['Этажи','estate_agent',2],['Новинка','dry_cleaning',-1]
  ]],
  [2080,29716,'улица Ползунова, 25',[
    ['Сашенька','toys'],['Ремонт','electronics_repair']
  ]]
]

function shops(w,contains,tools){
  for(const [id,bid,i,f] of [[1087,7850,1,.659],[1521,12889,3,.534]]){
    const d=w.doors[id]
    if(d?.b.id!==bid)continue
    const e=edge(d.b.p,i),q=e.point(f*e.length)
    tools.move(d,localFrame(q.x,q.z,e.angle))
  }
  const found=[]
  for(const [id,bid,addr,items] of roster){
    if(w.doors[id]?.b.id!==bid)continue
    for(const [name,type,level] of items){
      const [t]=listedBranches(w,contains,[[name,type,'sixth',[[bid,addr,id]]]])
      if(!t)continue
      if(level)t.level=level
      found.push(t)
    }
  }
  const sibling=w.buildings[29715],cafe=sibling?.addr
  if(cafe==='улица Ползунова, 25А'){
    const [main]=listedBranches(w,contains,[['Народная столовая','cafe','sixth',[[29715,cafe,15,10.36]]]])
    if(main){
      found.push(main)
      const [play]=listedBranches(w,contains,[['Wow Land','indoor_playground','wow-land',[[29715,cafe,sibling.doors[0].id]]]])
      if(play){play.level=3;found.push(play)}
    }
  }
  const steps=w.doors[1521]
  if(steps?.b.id===12889)tools.steps(steps,1.228,.302,2,1.137,1.909)
  const gum=w.doors[2080]
  if(gum?.b.id===29716)for(const t of gum.tenants)t.addr='улица Ползунова, 25Б'
  const tea=w.doors[2193]?.tenants.find(t=>t.name==='Чайный Йети')
  if(tea)Object.assign(tea,{addr:'бульвар Чавайна, 36А',level:2})
  homes(w,tools)
  return found
}

export function sixth(w,contains){
  if(w.doors[23]?.b.id!==32||w.buildings[7850]?.name!=='Времена года')return []
  const tools=clearanceTools(w),found=shops(w,contains,tools)
  const addr='Красноармейская улица, 118А'
  found.push(...listedBranches(w,contains,[
    ['Максавит','pharmacy','maksavit-118',[[29836,addr,19,2.947]]],
    ['ЭкспрессОкна','window_construction','express-118',[[29836,addr,17,4.162]]]
  ]))
  for(const [id,bid,half,height,count,start,depth] of [
    [2410,30235,1.629,.465,3,.917,1.623],
    [7621,29836,1.334,.885,6,.862,1.991]
  ]){
    const d=w.doors[id]
    if(d?.b.id===bid)tools.steps(d,half,height,count,start,depth)
  }
  for(const id of [2410,2411,7621,7622]){
    const d=w.doors[id]
    if(!d||![30235,29836].includes(d.b.id))continue
    d.sixthShop=true
    const end={x:d.x+4.46*d.nx,z:d.z+4.46*d.nz}
    tools.reserve(d,end,5.763)
  }
  for(const [id,key,levels,h] of [
    [32,'vizantiya',3,10.571],[7850,'seasons',2,8.562],
    [12889,'mermaid',2,7.344],[23532,'festival',2,8.64],
    [29715,'cantina',3,9.712],[696,'market',3,9.83],[782,'pushkin',4,13.07]
  ]){
    const b=w.buildings[id]
    Object.assign(b,{sixth:key,levels,h})
    const d=b.doors[0]
    tools.reserve(d,{x:d.x+5.4*d.nx,z:d.z+5.4*d.nz},7.14)
  }
  return found
}

// The corner wings of one cadastral address are separate footprints.
// Counts checked against housing registers, exact unnumbered door positions
// estimated from the staircase rhythm. Do not assign numbers from our order.
const wings=[
  ['vault',10,31.6,330,331],
  ['tile',10,31.1,29837,29838],
  ['coral',9,28.5,8154,8155],
  ['ochre',9,28.5,28835,28836,28837],
  ['silicate',5,16.1,29716,29717],
  ['step',9,28.4,29711],['panel',9,27.9,30235]
]
const frontDoors=[
  [330,5,14.4],[330,7,12.88],[331,7,13.21],[331,9,13.16],
  [29837,0,2.38],[29838,3,18.86],
  [8154,17,7.23],[8154,17,59.86],
  [29711,15,7.1],[29711,23,7.5],[29836,38,24.09]
]
function homes(w,tools){
  for(const [sixthHome,levels,h,...ids] of wings)for(const id of ids){
    const b=w.buildings[id]
    Object.assign(b,{sixthHome,levels,h})
    for(const span of b.spans||[])span.h=h
  }
  const span=w.buildings[330].spans[0]
  const a=aperture(span,0),b=aperture(span,1),dx=b.x-a.x,dz=b.z-a.z
  span.lenina={a,dx,dz,scale:1/(dx*dx+dz*dz)}
  span.riseFactor=.596
  span.base=3.325
  const tile=w.buildings[29837]
  tile.sixthAttic=tile.parts.find(p=>p.h>tile.h)
  // Several retail annexes share only the ground floor with apartments.
  // Trim the upper storeys along the surveyed building:part seam, keeping
  // the bridge cut-outs from the original footprints on both floors.
  for(const [id,first,last,k,terminal] of [[29716,3,7,1],[28836,16,33,0,true],[28837,17,19,0,true]]){
    const b=w.buildings[id],annex=b.parts[k]
    const p=b.p.slice(first*2,last*2+2)
    if(terminal)p.push(...annex.p.slice(-2))
    b.sixthTop={p,first,annex}
  }
  const shop=w.buildings[30235],body=shop.parts[0]
  // Two points along the shop wall mark entrances, not corners.
  const annex={...shop.parts[1],p:shop.parts[1].p.filter((_,k)=>![1,25].includes(k>>1))}
  shop.sixthTop={p:body.p,first:2,annex}
  const tower=w.buildings[29836]
  tower.sixthParts=tower.parts
  tower.h=tower.parts[2].h
  for(let i=15;i<24;i++){
    const e=edge(tower.p,i)
    tools.reserve(e.point(0,4.071),e.point(e.length,4.071),8.142)
  }
  for(const [id,i,u] of frontDoors){
    const b=w.buildings[id],e=edge(b.p,i)
    const p={...e.point(u),i,u,nx:e.nx,nz:e.nz,estimated:true}
    if(!residential(w,b,p,.956))continue
    b.porches.push(p)
    tools.reserve(p,e.point(u,4.38),3.29)
  }
  for(const d of tower.doors)if(d.extra)d.lobbyFloors=d.id===2813||d.id===2814?14:10
}
