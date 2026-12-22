import {edge} from './blocks.js'
import {localFrame,clearanceTools,awning,entranceFrame} from './civic-square.js'

export const rubiton=localFrame(2809,531,-1.214)
export const revizor=localFrame(486,428,1.956)
export const azimut=localFrame(1350,-97,1.94)
export const elkAngle=azimut.angle

function onEdge(b,j,at){
  const e=edge(b.p,j),p=e.point(at)
  return localFrame(p.x,p.z,e.angle)
}
function addition(world,b,frame){
  const d={id:world.doors.length,x:frame.x,z:frame.z,nx:-frame.s,nz:frame.c,b,estimated:true,tenants:[]}
  b.doors.push(d)
  world.doors.push(d)
  world.layers.doors.insert(d,d.x,d.z)
  if(world.coverage)world.coverage.entrances++
  return d
}
function hospitality(world,d,name,type,inside,level){
  const b=d.b
  const tenant={name,type,addr:b.addr,building:b.id,estimated:true,source:b.id===28857?'voskresensky9v':'voskresensky11',
    x:d.x-d.nx*inside,z:d.z-d.nz*inside}
  if(level)tenant.level=level
  if(world.coverage){
    world.coverage.listed++
    world.coverage.named++
    if(d.tenants.length===1)world.coverage.shared++
  }
  d.tenants.push(tenant)
  world.pois.push(tenant)
  world.layers.pois.insert(tenant,tenant.x,tenant.z)
  world.hospitality.push(tenant)
}

function rubitonComplex(world,b){
  const {steps,reserve,move,post,barrier}=clearanceTools(world)
  b.arrival='rubiton'
  b.h=16.247
  world.sites.arrivals.rubiton=b
  const main=world.doors[1427],restaurant=world.doors[1428]
  // Two matching stair flights flank the raised terrace. The restaurant
  // point was inside the building, previously snapped to a service corner.
  move(main,onEdge(b,4,21.948))
  move(restaurant,onEdge(b,4,12.732))
  for(const d of [main,restaurant])steps(d,1.532,1.284,8,1.353,3.535)
  for(const k of [-1,1]){
    for(const u of [3.228,6.687])post(rubiton.at(u*k,3.598),.12,4.476)
    barrier(rubiton.at(k*.182,1.339),rubiton.at(k*1.964,1.339),1.086,2.229)
  }
  awning(world,rubiton,-7.433,7.442,.38,4.264,4.011,5.726)
  reserve(rubiton.at(-16.993,5.172),rubiton.at(16.414,5.172),10.354)
  reserve(rubiton.at(-20.03,-10.51),rubiton.at(-20.03,4.87),5.952)
}
function revizorComplex(world,b){
  const {steps,reserve,move,post}=clearanceTools(world)
  const cafe=world.doors[1564],hotel=world.doors[1565]
  b.arrival='revizor'
  b.h=9.946
  world.sites.arrivals.revizor=b
  // The mapped main portal faces Gogolya. Preserve that surveyed point
  // for the hotel and project the cafe onto the adjacent courtyard wall.
  move(hotel,entranceFrame(cafe))
  Object.assign(hotel,{mapped:true,estimated:false,type:cafe.type,osm:12972185858})
  move(cafe,onEdge(b,2,34.298))
  cafe.mapped=false
  delete cafe.type
  steps(hotel,1.818,1.127,7,1.385,3.737,true)
  // The wheelchair ramp leads to the right of the top step. Its collision
  // rails stop at the landing so both approaches actually reach one door.
  const {x,z}=hotel.stairs.at(1.812,.747),nx=hotel.nz,nz=-hotel.nx
  const at=(u,v)=>({x:x+nz*u+nx*v,z:z-nx*u+nz*v})
  const side=b.sideRamp={x,z,nx,nz,at,porch:hotel,half:.677,start:.772,height:1.127,depth:8.036,count:512}
  world.sites.courtyardSteps.push(side)
  for(const k of [-1,1]){
    const a=at(k*side.half,0),b=at(k*side.half,side.depth)
    world.layers.fixed.insert({s:{a,b,dx:nx,dz:nz,len:side.depth},r:.03,thinRail:side},a.x,a.z,b.x,b.z,5.08)
  }
  for(const u of [-2.143,2.143])post(hotel.stairs.at(u,1.636),.139,4.513)
  awning(world,entranceFrame(hotel),-2.536,2.536,0,2.35,4.331,4.669)
  reserve(revizor.at(21.928,-22.424),revizor.at(22.048,-.226),5.643)
  reserve(revizor.at(-19.271,1.818),revizor.at(21.592,1.598),4.664)
}
function voskresensky(world,b){
  const {steps,reserve,move,post,barrier}=clearanceTools(world)
  world.sites.arrivals.azimut=b
  b.arrival='azimut'
  b.h=14.665
  const hotel=world.doors[2166]
  move(hotel,onEdge(b,2,8.925))
  const club=addition(world,b,onEdge(b,2,1.908))
  const patio=onEdge(b,2,25.907),front=patio.at(0,2.737)
  const trattoria=addition(world,b,localFrame(front.x,front.z,patio.angle))
  hospitality(world,club,'Клуб 1920','bar',4.592)
  hospitality(world,trattoria,'Траттория на Воскресенском','restaurant',6.54)
  hospitality(world,trattoria,'Лимон бар','bar',10.483)
  hospitality(world,hotel,'Кинокомпас','cinema',9.316,-1)
  steps(hotel,1.519,.833,5,.984,2.694)
  steps(club,1.217,.599,4,.743,1.974)
  awning(world,entranceFrame(hotel),-1.727,1.727,0,1.872,3.423,4.068)
  // The enclosed glass terrace has a real recess at the two-leaf entrance.
  const f=entranceFrame(trattoria)
  for(const [left,right] of [[-14.892,-1.445],[1.445,15.687]]){
    barrier(f.at(left+1.251,-1.316),f.at(right-1.251,-1.316),1.302,3.252)
    barrier(f.at(left+.132,-.099),f.at(right-.132,-.099),.112,3.171)
  }
  awning(world,f,-14.873,15.674,-2.698,.165,3.13,3.421)
  const elk=world.pois.find(t=>t.type==='artwork'&&t.name==='Золотой Лось'&&Math.hypot(t.x-1337,t.z+103)<2)
  if(elk){
    const l=localFrame(elk.x,elk.z,elkAngle)
    world.sites.elk=l
    barrier(l.at(-.731,0),l.at(.736,0),.528,.329)
    barrier(l.at(-.517,0),l.at(.531,0),.333,1.668)
    post(l.at(.863,0),.22,2.179)
  }
  world.sites.innCat=hotel.stairs.at(-2.187,1.153)
  post(world.sites.innCat,.298,1.434)
  const lights=world.sites.innLights=[]
  for(const u of [-31.21,-17.29,-4.027,10.431,24.194,37.892]){
    const v=14.198-u*.0077,p=azimut.at(u,v)
    if(world.blocked(p.x,p.z,.453))continue
    post(p,.096,4.117)
    for(const k of [-1,1])world.sites.civicLamps.push({...azimut.at(u+k*.537,v),y:3.774,innLamp:true})
    const q=azimut.at(u+1.619,v)
    post(q,.331,.477)
    lights.push({u,v})
  }
  reserve(azimut.at(-37.071,2.341),azimut.at(40.347,1.644),6.493)
  reserve(azimut.at(-37.051,13.859),azimut.at(40.396,13.32),8.163)
  reserve(azimut.at(-36.985,7.274),azimut.at(40.399,6.726),6.059)
  // The neighbouring row continues the embankment's brick frontage.
  // Address directories put both classes in 9V but do not distinguish
  // two street portals. Keep their lobby shared until a survey is available.
  for(const [id,number] of [[28857,'9В'],[28858,'9Б']]){
    const side=world.buildings[id]
    if(side?.addr!=='Воскресенский проспект, '+number||side.p.length!==8)continue
    side.arrival='gables'
    world.sites.arrivals[id]=side
    if(id===28857&&!side.doors.length){
      const portal=addition(world,side,onEdge(side,2,15.292))
      hospitality(world,portal,'Мультискилл','sports_centre',3.971,1)
      hospitality(world,portal,'Не школа вокала','music_school',6.73,3)
    }
  }
}
export function innIndex(world){
  world.hospitality=[]
  // These two public hotel addresses differ from the building labels
  // in the source snapshot. Keep the existing entrances and business IDs.
  for(const [id,name,old,address] of [
    [581,'Отель 2020','улица Суворова, 26','улица Суворова, 26Г'],
    [1699,'Слобода','Красноармейская слобода, 46А','Красноармейская слобода, 44А']
  ]){
    const d=world.doors[id]
    if(d?.b?.addr!==old||d.tenants[0]?.name!==name)continue
    d.b.addr=address
    for(const entry of d.b.doors)for(const t of entry.tenants)
      if(!t.addr||t.addr===old)t.addr=address
  }
  const hotel=world.doors[1427],inspector=world.doors[1565],az=world.doors[2166]
  if(hotel?.b?.id===11984&&hotel.b.parts?.length===2&&world.doors[1428]?.b===hotel.b&&hotel.tenants[0]?.name==='Рубитон')
    rubitonComplex(world,hotel.b)
  if(inspector?.b?.id===13211&&inspector.b.addr==='улица Гоголя, 2'&&world.doors[1564]?.b===inspector.b)
    revizorComplex(world,inspector.b)
  if(az?.b?.id===29832&&az.b.addr==='Воскресенский проспект, 11'&&az.tenants[0]?.name==='Azimut'&&az.b.doors.length===1)
    voskresensky(world,az.b)
}
