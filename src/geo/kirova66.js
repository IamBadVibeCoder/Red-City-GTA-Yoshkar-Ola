import {edge} from './blocks.js'
import {attachPoint,listedBranches,movePoint} from './branches.js'
import {clearanceTools,awning,localFrame} from './civic-square.js'
import {courtApron} from './court-aprons.js'

// OSM 1460856941 outlines the roof of the flower shop AND the sheltered
// waiting area. Keep the two ground footprints separate, with a bench
// inside the return, clear of the pole and of the original bus stop.
export function kirova66(w,box){
  const b=w.buildings[30551],shop=w.doors[877],stop=w.stops[26]
  if(!w.sites.remzavod65||b?.p[4]!==2554||b.doors.length||
      stop?.name!=='Микрорайон Восточный'||shop?.b.id!==5710)return
  const t=shop.tenants.find(p=>p.name==='Цветы 24'&&p.type==='florist')
  if(!t||shop.tenants.length<=1)return
  const savedTill=[t.x,t.z,t.name].join('|')
  const u=9.02,d=attachPoint(w,b,t,2,u)
  if(!d)return
  // Existing POI and old door 877 both survive. Only flower shop saves
  // should move. The repair counter still admits customers at №20.
  shop.tenants.splice(shop.tenants.indexOf(t),1)
  w.coverage.named--
  if(shop.tenants.length===1)w.coverage.shared--
  const old={id:shop.id,x:shop.x,z:shop.z,name:t.name,type:t.type}
  const wall=edge(b.p,2),at=wall.point,L=wall.length,end=13.12,base=2.576
  Object.assign(b,{addr:'улица Кирова, 14/1',roofShape:'flat',type:'kiosk',h:3.34})
  Object.assign(t,{savedTill,addr:b.addr,branchHours:'24/7'})
  b.kirova66={u,end,base}
  w.sites.kirova66={door:d,stop,earlier:[{d,old,t}]}
  function ring(a,c,back,front){
    return [at(a,front),at(c,front),at(c,back),at(a,back)].flatMap(p=>[p.x,p.z])
  }
  function part(...corners){
    const p=ring(...corners)
    return {p,...box(p),h:base}
  }
  b.groundWings=[part(0,end,-3.28,0),part(end,L,-3.28,-3.152),part(L-.104,L,-3.152,0)]
  const cap={p:b.p,...box(b.p),base,h:b.h}
  b.upperVias=[cap]
  w.layers.ceilings.insert(cap,cap.left,cap.top,cap.right,cap.bottom,5)
  const {barrier,reserve}=clearanceTools(w)
  barrier(at(end+.47,-2.716),at(L-.476,-2.716),.237,.474)
  reserve(at(-.2,-.54),at(L+.38,-.54),5.64)
  for(const [a,c] of [[-.48,6.45],[6.45,end],[end,L+.84]]){
    courtApron(w,{p:ring(a,c,a===end?-3.24:-.11,4.228),access:false})
  }
}

// Both public supermarket doors, including the western repair counter,
// reach the same tenants. The pickup has a separate northern landing.
export function family66(w,contains){
  const b=w.buildings[5710],site=w.sites.kirova66
  if(!site||!b||b.p[0]!==2654.2||b.addr!=='улица Воинов-Интернационалистов, 20')return []
  const [south,west,pickup]=[876,877,878].map(i=>w.doors[i])
  if([south,west,pickup].some(d=>d?.b!==b||d.tenants.length!==1))return []
  const [market,repair,parcel]=[south,west,pickup].map(d=>d.tenants[0])
  if(market.name!=='Магнит'||repair.name!=='Gigi'||parcel.name!=='Ozon')return []
  const north=edge(b.p,3),front=edge(b.p,4),road=edge(b.p,5)
  const u=61.66
  site.earlier.push({old:{id:pickup.id,x:pickup.x,z:pickup.z,name:parcel.name,type:parcel.type},d:pickup,t:parcel})
  movePoint(w.layers.doors,pickup,{...north.point(u),nx:north.nx,nz:north.nz,estimated:true})
  const savedTill=[parcel.x,parcel.z,parcel.name].join('|')
  movePoint(w.layers.pois,parcel,{...north.point(u,-1.92),savedTill,estimated:true})
  market.branchHours='08:00-23:00'
  market.searchAlias='Магнит Семейный'
  const other=listedBranches(w,contains,[
    ['Магнит Аптека','pharmacy','kirova66',[[b.id,b.addr,south.id]]],
    ['Отдел сухофруктов','food','kirova66',[[b.id,b.addr,south.id]]]
  ])
  const pharmacy=other.find(t=>t.type==='pharmacy')
  if(pharmacy)pharmacy.branchHours='09:00-21:00'
  const shared=b.doors.filter(d=>d.tenants.length>1).length
  south.tenants.push(repair)
  south.exitLabel='На Воинов-Интернационалистов'
  west.exitLabel='К улице Кирова'
  west.alternate=south.id
  west.tenants=[...south.tenants]
  w.coverage.shared+=b.doors.filter(d=>d.tenants.length>1).length-shared
  site.hall=b.family66={south,west,pickup}
  for(const [d,e]of [[south,road],[west,front],[pickup,north]])
    d.family66={u:(d.x-e.x)*e.nz-(d.z-e.z)*e.nx}
  Object.assign(b,{roofShape:'flat',type:'retail',h:9.51})
  const {post,barrier}=clearanceTools(w)
  function span(e,a,c,back,depth,floor,height){
    awning(w,localFrame(e.x,e.z,e.angle),a,c,back,depth,floor,height)
  }
  // The roofline is taller under the eastern service stair.
  span(road,45.1,64.14,-9.6,0,b.h,11.67)
  span(front,20.23,35.9,0,3.54,3.265,4.087)
  for(const a of [20.41,26.59,34.06])post(front.point(a,3.24),.076,3.29)
  span(north,u-1.82,u+1.86,0,1.98,2.85,3.42)
  span(road,25.81,35.86,0,2.81,2.89,3.56)
  // Two external steel flights lead to a non-public service door.
  barrier(road.point(55.01,.826),road.point(64.756,.826),.8,1.08)
  span(road,54.89,57.58,.017,1.68,5.25,5.45)
  const strip=(e,left,right,from,to,material)=>{
    for(let x=left;x<right;x+=9.4){
      const a=Math.min(right,x+9.4)
      const p=[e.point(x,from),e.point(x,to),e.point(a,to),e.point(a,from)].flatMap(p=>[p.x,p.z])
      courtApron(w,{p,material,access:false})
    }
  }
  strip(front,-4.5,front.length+5.4,0,5.48,'stone')
  strip(front,-4.5,front.length+5.4,5.48,6.11,'tar')
  strip(north,3.79,north.length,0,2.83,'tar')
  strip(road,0,road.length,0,5.57,'tar')
  return other
}

export function familySteps66(w,steps){
  const hall=w.sites.kirova66?.hall
  if(!hall)return
  function approach(d,start,depth,half,h,count,length){
    steps(d,start,depth,half,h,count,d,false)
    const p=d.stairs,middle=start*.5
    const ramp={...p.at(half,middle),nx:d.nz,nz:-d.nx}
    steps(ramp,0,length,middle-.056,h,0,ramp)
    d.family66.ramp=ramp.stairs
    for(const side of [-1,1]){
      const from=side===1?p.start:0
      const a=p.at(side*half,from),b=p.at(side*half,p.depth)
      const s={a,b,dx:p.nx,dz:p.nz,len:p.depth-from}
      w.layers.fixed.insert({s,r:.036,thinRail:p},a.x,a.z,b.x,b.z,5.08)
    }
  }
  approach(hall.pickup,1.214,1.856,1.132,.265,2,3.714)
  approach(hall.south,1.52,2.43,1.475,.439,3,5.74)
  // Exit and entrance on the southern elevation have separate flights.
  const s=hall.south.stairs,entry={...s.at(-4.121,0),nx:s.nx,nz:s.nz}
  steps(entry,s.start,s.depth,1.482,s.height,s.count,entry)
  hall.outgoing=entry.stairs
}
