import {edge} from './blocks.js'
import {listedBranches} from './branches.js'
import {lay} from './walk.js'
import {localFrame,entranceFrame,awning,clearanceTools} from './civic-square.js'

export const boulevard=localFrame(456.5,-97.7,.366)
const kiosks=[11974,11975,11976,11977,11978,11979,29720,29721]

// OSM identifies a florist and a gift seller in the two otherwise unnamed
// kiosks. The generic shop types are real, the exact entrance side is not.
function kioskDoor(w,id,idx,name,type,node,entries){
  const b=w.buildings[id]
  if(!b?.octagonal||b.doors.length)return
  const side=edge(b.p,idx),p=side.point(side.length*.5)
  const t={x:+b.x.toFixed(1),z:+b.z.toFixed(1),name,type,building:id,source:'osm',osm:node,estimated:true}
  const d={id:w.doors.length,...p,nx:side.nx,nz:side.nz,estimated:true,b,tenants:[t]}
  if(!lay(w,d))return
  b.doors.push(d)
  w.doors.push(d)
  w.layers.doors.insert(d,p.x,p.z)
  w.pois.push(t)
  w.layers.pois.insert(t,t.x,t.z)
  entries.push(t)
  if(w.coverage){
    w.coverage.entrances++
    w.coverage.named++
    w.coverage.listed++
  }
}

export function chavaynIndex(w,contains){
  const address='бульвар Чавайна, 36'
  const entries=listedBranches(w,contains,[
    ['Сабджой','fast_food','vladis1694447',[[29876,address,11,14.141]]],
    ['Шаурма 12','fast_food','shaurma12',[[29876,address,11,7.658]]],
    ['Пышки из Питера','fast_food','pyshki',[[29876,address,11,2.835]]]
  ])
  // Preserve all mapped octagonal footprints, including those on the
  // northern and southern sides of the other two crossings.
  for(const id of kiosks){
    const b=w.buildings[id]
    if(b?.p.length===16&&b.h===5&&b.roofShape==='dome')b.octagonal=true
  }
  kioskDoor(w,11979,2,'Цветочный киоск','florist',9214270584,entries)
  kioskDoor(w,29721,0,'Сувенирный киоск','gift',9214327766,entries)
  const {reserve}=clearanceTools(w)
  for(const id of kiosks){
    const b=w.buildings[id]
    if(!b?.octagonal)continue
    for(const d of b.doors){
      d.noGlass=true
      const f=localFrame(d.x,d.z,Math.atan2(-d.nx,d.nz))
      reserve(f.at(-1.06,1.26),f.at(1.06,1.26),2.95)
    }
  }
  alleyIndex(w)
  shops(w)
  return entries
}

// Both basins are empty in October. The eastern one is the small circular
// fountain at Voznesenskaya, the western one is a stepped cascade.
export const writer={x:413.8,z:-116.4,angle:boulevard.angle-Math.PI/2}
export const roundBasin={x:573.55,z:-55.71,r:3.47}
export const cascade=localFrame(243.55,-181.35,Math.atan2(10.55,27))
const {at,angle}=boulevard
const location=(u,v)=>({...at(u,v),u,v})
export const strips=[
  [-266.91,-218.23,-1.936,22.991],[-218.23,-164.6,-1.936,17.844],
  [-164.6,-108,-1.936,17.844],[-108,-60.44,-1.936,17.844],
  [-60.44,-21.64,-1.936,17.844],[-21.64,-3.78,-2.678,26.609],
  [3.78,22.4,-2.856,26.646],[22.4,74.6,-2.878,17.66],
  [74.6,121.73,-2.878,17.66],[121.73,147.98,-3.217,25.126]
].map(([l,r,v,width])=>({...location((l+r)*.5,v),l,r,width}))
export const bedIds=[980,981,982,983,2291,2292,2293,2294,2295,2296]

export function onBoulevard(x,z,r){
  if(x<192||x>618||z< -222||z> -18)return false
  const dx=x-boulevard.x,dz=z-boulevard.z
  const u=dx*boulevard.c+dz*boulevard.s,v=dz*boulevard.c-dx*boulevard.s
  return u>=-269-r&&u<149+r&&Math.abs(v+2.55)<14.604+r
}

function alleyIndex(w){
  if(!w.buildings[11974]?.octagonal||w.segments[51364]?.r.type!=='cycleway')return
  const {post,barrier}=clearanceTools(w)
  const lights=[],bins=[],trees=[],shrubs=[],benches=[]
  const signs=new Map()
  // Traffic markings remain on the surveyed crossing nodes. Move the
  // three posts clear of the pedestrian and cycle approaches to the park.
  for(const q of w.layers.crossings.at(192.4,-203.1)){
    if(q.x===192.4&&q.z===-203.1)signs.set(q,{x:187.71,z:-202.29,angle:-2.789})
    if(q.x===194.7&&q.z===-209.4)signs.set(q,{x:191.47,z:-212.63,angle:-2.792})
    if(q.x===187.5&&q.z===-189.8)signs.set(q,{x:184.24,z:-192.94,angle:-2.789})
  }
  const place=w.sites.chavaynAlley={lights,bins,trees,shrubs,benches,signs}
  // Keep the crossing marker over the painted stripes, but put the
  // physical pole to the side of the footway at the south-west corner.
  const node=w.segments[671]?.b
  if(node)for(const p of w.layers.crossings.at(node.x,node.z)){
    if(Math.hypot(p.x-node.x,p.z-node.z)<.12)signs.set(p,{...at(-12.613,19.445),angle:angle+Math.PI*.5})
  }
  const a=localFrame(writer.x,writer.z,writer.angle)
  for(const k of [-1,0,1])barrier(a.at(k*.591,-.514),a.at(k*.591,.519),.332,2.081)
  post(writer,.729,5.244)
  post(roundBasin,3.396,.736)
  post(roundBasin,1.128,.981)
  for(const k of [-1,1]){
    barrier(cascade.at(-14.297,k*2.762),cascade.at(14.297,k*2.762),.168,.779)
    barrier(cascade.at(k*14.297,-2.78),cascade.at(k*14.297,2.78),.171,.779)
  }
  for(const [u,top] of [[-11.65,1.26],[-5.37,.91],[.86,.74],[7.38,.565]])post(cascade.at(u,0),2.85,top)
  // The mapped cycle lanes are retained next to, not on, the central
  // pedestrian strips. Keep all interactive furniture out of their way.
  for(const k of [-1,1]){
    const offset=u=>u<0?-1.875+k*8.796:-2.77+k*8.611
    for(const u of [-246,-223,-201,-179,-157,-135,-113,-91,-69,-47,-25,25,48,71,94,117]){
      const v=offset(u),p=location(u,v)
      post(p,.118,4.118)
      lights.push(p)
      for(const sign of [-1,1])w.sites.civicLamps.push({...at(u+sign*.465,v),y:3.712,boulevard:true})
    }
    for(const u of [-239.5,-216.5,-188.53,-170.07,-147.17,-126,-102,-82,-64.23,-56.6,-39.42,-32.62,
      32.58,39.36,56.67,63.41,80.8,102.64,109.42,123.28]){
      const v=offset(u)-k*.334
      const pos={...location(u,v),angle:angle+(k<0?Math.PI:0),boulevard:true}
      w.benches.push(pos)
      benches.push(pos)
      w.layers.benches.insert(pos,pos.x,pos.z)
      const bin=location(u+(k<0?1.757:-1.757),v)
      bins.push(bin)
      post(bin,.265,.788)
    }
    for(let i=0;i<53;i++){
      const u=i<32?-245.75+i*7.022:24.77+(i-32)*5.339
      const v=offset(u)+k*(1.654+.342*Math.sin(i*1.78+k))
      const p=at(u+.281*Math.cos(i),v)
      if(w.structural(p.x,p.z,.674)||w.nearest(p.x,p.z,1.479,()=>true))continue
      const kind=i%5===3?2:i%3===0?0:1
      trees.push({...p,h:9.974+((i*3.756+2.971*k+6)%4.144),kind,angle:i*.8344+k})
    }
    for(let j=0;j<68;j++){
      const u=j<43?-242.38+j*5.053:25.743+(j-43)*3.901
      if(j%7>=5)continue
      const v=offset(u)+k*1.59
      const p=at(u,v)
      if(w.nearest(p.x,p.z,1.43,()=>true)||w.structural(p.x,p.z,.68))continue
      shrubs.push({...p,h:.888+(j*.317+k+3)%1.029,kind:j%3===2?3:0,angle:j})
    }
  }
  // Verge offsets measured from the road edge, shared with the span
  // wires. Leave a metre between posts and cycle centrelines.
  for(const [id,offsets] of [[40562,[1.745,.464,.431]],[40564,[.81,1.654]],[670,[2.145,2.157]],[671,[.458]],
    [1458,[.46]],[40570,[.672,.563]],[40572,[.514,.439]]])w.segments[id].lampVerge=offsets
  place.cycle=w.segments.slice(51351,51370).concat(w.segments.slice(51386,51392))
}

// A corner of the souvenir kiosk is only 49 cm from the original bike
// centreline. Retain the single shared crossing and the source indices,
// shifting that one junction 32 cm towards the verge.
export function commonJunction(data,ids,x,z,u,v){
  const paths=ids.map(i=>data.roads?.[i])
  if(!paths.every(r=>r?.p.some((a,i)=>!(i%2)&&a===x&&r.p[i+1]===z)))return
  for(const path of paths){
    for(let i=0;i<path.p.length;i+=2){
      if(path.p[i]===x&&path.p[i+1]===z){
        path.p[i]=u
        path.p[i+1]=v
      }
    }
  }
}

export function chavaynCrossing(data){
  commonJunction(data,[8694,11628,17489],596.7,-61,596.8,-61.3)
  // Two lateral flights in front of no. 128. Route the walk around the
  // rail, still inside the paved footway, preserving the yard connection.
  if(data.buildings[693]?.addr==='Советская улица, 128'){
    commonJunction(data,[3070,11630],402,-93.8,402.9,-96.1)
    commonJunction(data,[11630,12175,12177,14994],437.7,-80.4,438.6,-82.7)
  }
}

export function domeRadiusAt(y){
  if(y<3.109)return 2.4
  if(y<3.852)return 2.416-.416*(y-3.109)
  if(y<4.443)return 2.107-.91*(y-3.852)
  if(y<4.839)return 1.569-1.773*(y-4.443)
  return Math.max(.093,.867-4.927*(y-4.839))
}

export const landingDepth=2.672
export const bySovietShop=(x,z)=>x>415&&x<428&&z> -91&&z< -81

function shops(w){
  const d=w.doors[340]
  if(d?.b.id!==693||d.tenants[0]?.name!=='Инь-Ян')return
  const {post,reserve}=clearanceTools(w)
  for(const [id,color] of [[29876,'#e5e6da'],[693,'#ebd7b7'],[719,'#e9dfc5'],[721,'#e9d8bd'],
    [7911,'#e9d8bd'],[831,'#e4d8bb'],[830,'#efddb3']]){
    const b=w.buildings[id]
    if(!b)continue
    b.chavaynCorner=true
    b.color=color
  }
  for(const [id,index,width] of [[29876,0,4.36],[29876,10,2.38],[29876,11,2.79],[693,4,8.94],[693,5,4.84],
    [719,4,4.61],[7911,2,6.01],[721,3,2.39],[830,3,2.37],[831,3,2.37],[831,4,5.72]]){
    const e=edge(w.buildings[id].p,index)
    reserve(e.point(-.4,width*.5),e.point(e.length+.4,width*.5),width+.147)
  }
  const frame=entranceFrame(d),half=landingDepth*.5
  const origin=frame.at(0,half),height=.984,start=1.297,depth=3.377,count=6
  const both=[]
  for(const k of [-1,1]){
    const nx=k*d.nz,nz=-k*d.nx
    const at=(u,v)=>frame.at(k*v,half-k*u)
    const s={...origin,nx,nz,half,height,start,depth,count,at,porch:d,side:k}
    w.sites.courtyardSteps.push(s)
    both.push(s)
    const a=frame.at(0,landingDepth),b=frame.at(k*depth,landingDepth)
    const rail={a,b,dx:nx,dz:nz,len:depth}
    w.layers.fixed.insert({s:rail,r:.043,thinRail:s},a.x,a.z,b.x,b.z,5.08)
    post(frame.at(k*1.243,2.526),.053,3.717)
  }
  d.stairs=both[1]
  d.sideStairs=both
  awning(w,frame,-1.512,1.512,0,2.716,3.484,4.223)
  reserve(frame.at(-4.286,1.717),frame.at(4.286,1.717),4.638)
}
