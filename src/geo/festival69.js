import {retirePorch} from './retire-porch69.js'
import {installWings} from './wings46.js'
import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {installRetail} from './retail47.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'
import {lay} from './walk.js'
import {courtApron} from './court-aprons.js'

const former={
  2048:[-3400.737,-1260],2049:[-3398.621,-1230.046],2051:[-3395.975,-1192.6],
  2393:[-3441.846,-1503.384],2394:[-3436.162,-1555.454],1578:[-3296.335,-1658.055]
}
const day='08:00-20:00',late='09:00-21:00',long='08:00-22:00'
const fronts=[
  [29580,66,[
    [2048,'market',6,2.532,[['Йола-маркет','08:00-13:00,13:30-20:00'],['Сернурский сырзавод',day],
      ['Продуктовый дворик',day,'convenience'],['Птица',day,'butcher'],['Фрукты и овощи',day,'greengrocer']]],
    [2049,'maks',6,8.68,[['Ozon',late],['Максавит','08:00-21:00','pharmacy']]],
    [2050,'piv',5,66.31,[['Пивпункт','11:00-22:00']]],
    [2051,'tailor',5,18.03,[['Портная.ru','09:00-20:00'],['Smoke Line','10:00-22:00','tobacco'],
      ['БалконЦентр12','Tu-Sa 10:00-18:00','window_construction']]],
    [0,'milena',5,20.894,[['Милена','Mo-Fr 09:00-19:00; Sa-Su 09:00-18:00','hairdresser']]],
    [0,'soika',5,70.493,[['Сойка влюбленная',day,'florist']]],
    [0,'raduga',4,34.28,[['Улыбка радуги',late,'cosmetics']]],
    [0,'red',4,39.08,[['Красное&белое','09:00-22:05','alcohol']]]
  ]],
  [30184,'58А',[
    [2393,'five',6,43.76,[['Пятёрочка',long],['5Post',long,'outpost']]],
    [2394,'ozon',6,21.896,[['Ozon',late],['Здравсити',late,'pharmacy']]],
    [0,'germetik',6,15.79,[['Герметик','Mo-Fr 08:30-17:00; Sa 09:00-13:00','doityourself'],
      ['Азбука уюта','Mo-Fr 08:00-17:00; Sa 08:00-14:00','construction_company']]],
    [0,'detskiy',6,10.62,[['Детский','10:00-20:00','toys'],['Краса','10:00-20:00','beauty'],
      ['Ks lash room',null,'beauty'],['Юрстрой','Mo-Fr 09:00-13:00,14:00-18:00','office'],
      ['Студия английского Ксении Лукьяновой','Mo-Fr 08:00-16:00','language_school']]]
  ]],
  [13239,56,[[1578,'vita',2,87.46,[['Вита Экспресс','08:00-21:00']]]]],
  [13240,56,[
    [0,'boom',4,2.14,[['Бум Кидс','Mo-Fr 09:00-20:00','childcare']]],
    [0,'nursery',4,40.31,[['Счастливый малыш','Mo-Fr 07:00-18:00','kindergarten']]]
  ]]
]

// A changed section keeps the old save linked to the closest remaining
// landing at its own address. Exact new entries use the released indices.
export const festivalFormer=[
  [7316,7315,30184,29580],[6209,6208,13239,29580]
]
export const festivalAliases=[[6199,6198],[6204,6203],[6206,6205]]
export const festivalHomes=[
  [13235,62,9,[[2,20.21,6198]]],
  [13237,60,9,[[2,20.42,6203]]],
  [13238,58,9,[[2,21.83,6205]]],
  [13234,64,9,[[2,11.67,6196],[2,36.07,6197]]],
  [29580,66,9,[
    [0,8.79,6941],[1,2.319,6940],[1,17.19,7316],
    [1,37.65,6209],[1,48.65,6939],[2,19.07,6938]
  ]],
  [30184,'58А',9,[[4,24.79,7315],[4,51.11,7317]]],
  [13239,56,9,[[0,12.46,6207],[0,51.87,6208]]],
  [13240,56,9,[[6,9.54,6210],[6,30.83,6211]],3]
]
function homes(w,site){
  for(const [id,lobby,from,to] of festivalFormer){
    const d=w.doors[id],a=w.buildings[from]
    a.doors.splice(a.doors.indexOf(d),1)
    a.porches.splice(a.porches.indexOf(d.porch),1)
    d.b=w.buildings[to]
    d.b.doors.push(d)
    d.b.porches.push(d.porch)
    d.previousLobby=lobby
  }
  for(const [id,num,levels,entries,start=1] of festivalHomes){
    const b=w.buildings[id]
    b.levels=levels
    b.festivalHomes69=num
    for(const [j,[i,u,key,count=3]]of entries.entries()){
      placeNumberedPorch(w,b,i,u,j+start,key,count,'festival69')
      site.stairs.push(key??w.doors.length-1)
    }
    b.porches.sort((a,b)=>a.stairNo-b.stairNo)
  }
  for(const [prior,key]of festivalAliases)retirePorch(w,w.doors[prior],w.doors[key])
}
// The market hall sits next to a different flight. Distinct leaf centres
// are verified against the final group instead of the obsolete OSM pins.
function portal(w,b,i,u){
  const e=edge(b.p,i)
  if(u<1.46||u>e.length-1.46)return
  const d={id:w.doors.length,...e.point(u),nx:e.nx,nz:e.nz,b,tenants:[],estimated:true}
  return lay(w,d)?d:null
}
function shopWing(b,box){
  // The two workshop contours are rounded independently in OSM. Omit
  // the redundant intermediate point on the south wall before snapping
  // both ends of the party walls to the exact common outline.
  const [tower,wing]=b.parts
  const p=[...wing.p.slice(0,4),...wing.p.slice(6)]
  const shell={...b,parts:[tower,{...wing,p}]}
  if(!installWings(shell,box,[30184,30,-3452.5,-1508.4,[
    [30,[0,4,2,5],[4,5,-2,-2]],
    [4,[5,4,7,5],[0,1,2,3,4,-1,-1,5,6,7,8]]
  ]]))return false
  Object.assign(b,{volumes:shell.volumes,wingHeights:shell.wingHeights})
  return true
}
function paving(w,b,i,from,to,v0,v1,material='stone'){
  const f=edge(b.p,i)
  return courtApron(w,{p:[[from,v0],[to,v0],[to,v1],[from,v1]].flatMap(([u,v])=>{
    const a=f.point(u,v)
    return [a.x,a.z]
  }),material,access:false})
}
export function festival69(w,contains,box){
  const out=[]
  if(!w.sites.druzhby68||w.sites.festival69||w.buildings[30184]?.parts?.length!==2||
    !festivalHomes.every(([bid,num,,entries])=>w.buildings[bid]?.addr==='Фестивальная улица, '+num&&
      entries.every(([, ,key])=>key==null||w.doors[key]?.porch?.estimated&&!w.doors[key].previousPorch&&
        w.doors[key].b?.id===(festivalFormer.find(f=>key===f[0])?.[2]??bid))))return out
  const site=w.sites.festival69={first:w.doors.length,doors:[],earlier:[],stairs:[]}
  homes(w,site)
  for(const [id,num,units] of fronts){
    const b=w.buildings[id]
    installRetail(w,b,units,contains,out,'festival69',former,[],portal)
    if(!b.festival69)continue
    b.festival69=num
    for(const d of b.doors)if(d.festival69&&former[d.id]){
      for(const [j,t] of d.tenants.entries()){
        if(j>0&&d.festival69.key==='market')t.hallStand=true
        if(t.source==='festival69')continue
        t.savedTill??=[t.x,t.z,t.name].join('|')
        movePoint(w.layers.pois,t,{x:d.x-d.nx*(2.62+j*.44),z:d.z-d.nz*(2.62+j*.44)})
      }
    }
    if(id===30184){
      if(!shopWing(b,box))continue
      paving(w,b,6,.22,64.99,.16,2.77)
    }
    if(id===29580){
      paving(w,b,6,.12,29.18,.04,4.73)
      paving(w,b,4,30.64,41.56,0,4.17)
      paving(w,b,5,.11,82.28,.08,4.14)
    }
  }
  return out
}
const flights={
  maks:[7,1.462],soika:[6,1.118],
  raduga:[7,1.393],five:[2,1.601],ozon:[2,1.122],germetik:[2,1.19],detskiy:[1,1.187],
  vita:[8,1.417],boom:[7,1.285],nursery:[7,1.449]
}
// The marker is at the foot of the salon's seven steel treads. They
// run along the shop wall towards the glazed landing by the tailor.
function salonSteps(w,d,steps){
  const shift=1.032,start=1.023,n=7,{nx,nz,x,z}=d
  const p={x:x+shift*nx,z:z+shift*nz,nx:nz,nz:-nx}
  steps(p,start,start+.287*n,.849,.149*n,n,d,false)
  const s=d.stairs
  Object.assign(s,{side:true,shift,entryDepth:0})
  steps({...p,nx:-nz,nz:nx},start,start,s.half,s.height,0,null,false)
  const rail=(a,b)=>{
    const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)
    w.layers.fixed.insert({s:{a,b,dx:dx/len,dz:dz/len,len},r:.035,thinRail:s},a.x,a.z,b.x,b.z,5.08)
  }
  rail(s.at(s.half,-start),s.at(s.half,s.depth))
  rail(s.at(-s.half,-start),s.at(s.half,-start))
}
export function festivalSteps69(w,steps){
  for(const d of w.sites.festival69?.doors||[]){
    if(d.festival69.key==='milena')salonSteps(w,d,steps)
    const pair=flights[d.festival69.key]
    if(!pair)continue
    const [n,half]=pair
    steps(d,1.06,1.06+n*.284,half,n*.147,n,d,n>=3)
  }
}

// Customer parking on the building side of the main street. Roadside
// rows face the carriageway and do not offer automatic NPC departures
// across both traffic lanes. Preserve a clear gap at the two side roads.
export function festivalBays69(w){
  if(!w.sites.stroiteleyBays68||w.sites.festivalBays69||w.buildings[29580]?.addr!=='Фестивальная улица, 66')return []
  const site=w.sites.festivalBays69={first:w.parking.length,count:0,areas:[]},out=[]
  for(const [id,t,n,v] of [[35995,34.12,4,7.44],
    [35996,22.58,4,7.14],[35996,38.47,4,7.08]]){
    const s=w.segments[id],{a,dx,dz}=s
    const point=(u,d)=>[a.x+u*dx-d*dz,a.z+u*dz+d*dx]
    const l=t-n*1.42-.26,r=t+n*1.42+.26
    const p=[...point(l-1.071,3.717),...point(r+1.071,3.717),...point(r,5.25),
      ...point(r,v+3.038),...point(l,v+3.038),...point(l,5.25)]
    site.areas.push(courtApron(w,{p,kerbs:[1,2,4,5]}))
    out.push([-29580,...point(t,v),Math.atan2(dz,dx),n,true,'unmarked',.72])
    site.count+=n
  }
  return out
}
