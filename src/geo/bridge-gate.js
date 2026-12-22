import {edge} from './blocks.js'
import {localFrame,clearanceTools,entranceFrame,awning} from './civic-square.js'

// The four edges of the bridge gate are not parallel in the 0.1 m extract.
// This common frame is a fit to the long sides, measured towards the water.
export const eastGate=localFrame(1164.5,167.75,1.93)
export const eastPortals=[
  {u:-18.84,r:2.182,sill:3.819,back:-3.505,front:9.413,top:11.46},
  {u:-.127,r:3.398,sill:6.113,back:-9.376,front:9.527,top:15.876},
  {u:18.47,r:2.126,sill:3.818,back:-2.024,front:9.919,top:12.58}
]
export function gatewayCeiling(p,x,z,margin){
  const a=p.frame||eastGate
  const u=Math.abs((x-a.x)*a.c+(z-a.z)*a.s-p.u)+margin
  return p.sill+Math.sqrt(Math.max(0,p.r*p.r-u*u))*(p.rise==null?1:p.rise/p.r)
}
function polygon(l,r,back,front){
  const p=eastGate.at
  return [p(r,back),p(l,back),p(l,front),p(r,front)].flatMap(v=>[v.x,v.z])
}
function opening(p){
  return {p:polygon(p.u-p.r,p.u+p.r,p.back,p.front),base:p.sill,h:p.top,gateway:p}
}
function fit(b,i,u,d){
  const p=eastGate.at(u,d)
  b.p[2*i]=p.x;b.p[2*i+1]=p.z
}
// All three pedestrian passages already have surveyed paths. The original
// 2.2 m between the centres of the gate piers is much narrower than the
// arch seen in the photograph. Retain the outer walls and path axes.
export function prepareEastGate(data){
  const [north,main,south]=eastPortals
  const left=data.buildings[10598],right=data.buildings[10599]
  const library=data.buildings[23118],rear=data.buildings[23119]
  const college=data.buildings[23653],wing=data.buildings[23654]
  if(left?.name!=='Спасская башня'||right?.name!==left.name||left.parts?.[0]?.base!==9.3||
    library?.p[0]!==1134.5||rear?.p[0]!==1163.3||college?.p[0]!==1162.7||wing?.p[0]!==1159.2)return
  left.p=polygon(-9.912,main.u-main.r,main.back,main.front)
  right.p=polygon(main.u+main.r,9.318,main.back,main.front)
  left.spans=[opening(main)]
  left.h=right.h=main.top
  fit(wing,2,north.u+north.r,north.back)
  fit(wing,3,north.u+north.r,north.back+.065)
  fit(wing,4,north.u+north.r,north.front)
  fit(college,0,north.u-north.r,north.front)
  fit(college,1,north.u-north.r,north.back)
  college.spans[0]=opening(north)
  fit(rear,2,south.u-south.r,south.front)
  fit(rear,3,south.u-south.r,south.front-.06)
  fit(rear,4,south.u-south.r,south.back)
  fit(library,4,south.u+south.r,south.back)
  fit(library,5,south.u+south.r,south.back+.062)
  fit(library,6,south.u+south.r,south.front)
  library.spans[0]=opening(south)
  for(const b of [left,right,wing,rear])b.gateway=true
  wing.h=north.top
  college.h=13.526
  rear.h=library.h=south.top
  library.gatewayLibrary=true
  college.gatewayCollege=true
  const museum=data.buildings[13199]
  if(museum?.addr==='улица Эшкинина, 10А'&&museum.p.length===10)museum.gatewayMuseum=true
  const flat=data.buildings[13301]
  if(flat?.addr==='бульвар Чавайна, 25'&&flat.levels===16&&flat.p.length===28)flat.gatewayApartment=true
}
export function eastGateIndex(world,box){
  const b=world.buildings[10598]
  if(!b?.gateway)return
  world.sites.eastGate=b
  libraryPorch(world)
  // Upper lantern and spire are modelled separately from the arched base.
  for(const [w,base,h] of [[11.869,15.87,20.36],[10.23,20.36,24.145],[8.46,24.145,30.763],[6.792,30.76,35.599],[4.92,35.597,42.187],[3.17,42.18,49.12],[1.84,49.117,53.01],[.784,53,56.78]]){
    const p=polygon(-.127-w*.5,-.127+w*.5,-w*.5,w*.5)
    const span={p,base,h,...box(p)}
    world.layers.ceilings.insert(span,span.left,span.top,span.right,span.bottom,5)
  }
  const {reserve}=clearanceTools(world),a=eastGate.at
  reserve(a(-20.9,11.346),a(31.62,11.346),3.211)
  reserve(a(-.124,-20.347),a(-.124,10.899),9.523)
  const lib=edge(world.buildings[23118].p,8)
  reserve(lib.point(-.41,2.513),lib.point(37.68,2.513),5.216)
  reserve(lib.point(37.59,2.631),lib.point(37.59,8.869),2.321)
  if(world.buildings[13199]?.gatewayMuseum){
    const point=world.doors[1558]?.tenants?.[0]
    if(point?.name==='Национальный музей Марий Эл'&&point.type==='museum'){
      point.name='Музей истории и археологии'
      point.addr=world.buildings[13199].addr
    }
    const museum=edge(world.buildings[13199].p,1)
    reserve(museum.point(-.351,2.139),museum.point(48.819,2.139),4.466)
  }
  for(const p of eastPortals)reserve(a(p.u,p.back-2),a(p.u,p.front),p.r*2+.03)
}

// The library documentation shows a four-arch portico, two flights of
// the accessible ramp and seven shallow treads. The public door is in the
// third bay. Its original point and normal stay on the street elevation.
function libraryPorch(world){
  const d=world.doors[1906]
  if(!d?.b.gatewayLibrary||d.tenants[0]?.type!=='library')return
  const {post,reserve,barrier}=clearanceTools(world)
  const {x,z,nx,nz}=d,at=(u,v)=>({x:x+nz*u+nx*v,z:z-nx*u+nz*v})
  const list=world.sites.courtyardSteps
  const block=(l,r,max,height,depth=max)=>{
    const u=(l+r)*.5,p=at(u,0)
    const s={...p,nx,nz,half:(r-l)*.5,height,start:max,depth,count:7,porch:d,at:(a,v)=>at(u+a,v)}
    list.push(s)
    return s
  }
  const height=1.064,start=2.351,depth=4.366
  d.stairs=block(-3.9,1.3,start,height,depth)
  d.stairs.approach=1.3
  block(-6.5,-3.9,start,height)
  block(1.3,4,start,height)
  block(11.053,12.673,3.829,height*.5)
  const surfaces=d.b.portico=[]
  function run(l,r,a,h,from,to){
    const sign=from>to?1:-1
    const u=sign>0?l:r,v=(a+h)*.5
    const p=at(u,v)
    list.push({...p,nx:nz*sign,nz:-nx*sign,half:(h-a)*.5,height:Math.abs(from-to),
      base:Math.min(from,to),start:0,depth:r-l,count:2048,porch:d,at:(x,z)=>at(u+z*sign,v-x*sign)})
    surfaces.push({l,r,a,h,from,to})
  }
  run(4,11.053,0,1.688,height,height*.5)
  run(4,11.053,1.688,3.829,0,height*.5)
  const rail=d.b.porticoRails=[]
  for(const [x,z,u,v,y,q=y] of [
    [-6.5,0,-6.5,start,height],[-6.5,start,-3.9,start,height],[-3.9,start,-3.9,depth,height,0],
    [1.3,start,1.3,depth,height,0],[1.3,start,4,start,height],[4,1.688,4,start,height],
    [4,1.688,11.053,1.688,height,height*.5],[11.053,1.688,4,1.688,height*.5,0],
    [4,3.829,11.053,3.829,0,height*.5],[11.053,3.829,12.673,3.829,height*.5],
    [12.673,3.829,12.673,0,height*.5]
  ]){
    rail.push({x,z,u,v,y,q})
    if(x===11.053&&v===1.688)continue
    barrier(at(x,z),at(u,v),.036,Math.max(y,q)+.931)
  }
  barrier(at(-6.818,0),at(-6.818,2.211),.18,12.473)
  for(const u of [-6.5,-3.9,-1.3,1.3,3.9])post(at(u,1.941),.321,5.51)
  awning(world,entranceFrame(d),-6.837,4.234,0,2.351,4.985,12.58)
  reserve(at(-13.794,2.638),at(14.295,2.638),5.276)
}
