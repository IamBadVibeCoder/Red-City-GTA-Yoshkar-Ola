import {localFrame,clearanceTools,awning} from './civic-square.js'
import {edge} from './blocks.js'
import {commonJunction} from './chavayn.js'

// OSM ways 108105780/781/784. The four-storey corner of 23 is part
// of the pink ensemble, distinct from the five-storey block to its south.
export const prospect=localFrame(6.5,406.5,.359)
export const frontGate={u:9.546,half:2.101,depth:1.858}
export const workSite={front:1.129,side:3.164,first:12.45,last:74.469}

export function prepareSoviet(data){
  if(data.buildings[6235]?.p[6]!==72.8||data.buildings[6234]?.p[2]!==-51.9)return
  // At Volkov Street the mapped footway is 0.88 m from the wall,
  // inside the hoarding and the two stair flights in the photographs.
  // Place its linked endpoints on the open pavement, retaining every way.
  commonJunction(data,[4026,12985],56.4,477,60.6,478.6)
  commonJunction(data,[4026,8999,11668],74.5,427.9,78.7,429.5)
}

export function sovietIndex(w){
  const west=w.buildings[6232],corner=w.buildings[6234],east=w.buildings[6235]
  if(w.doors[978]?.b!==east||w.doors[977]?.b!==corner||!west?.doors||!corner?.doors||!east?.doors)return
  const {move,barrier,post,reserve}=clearanceTools(w)
  const {at,c,s,x,z}=prospect
  const trees=w.sites.sovietTrees=[]
  // Protect all seventeen surveyed trunk positions. Their order and
  // spacing are part of the view from the square across the prospect.
  for(const t of w.trees){
    if(t.x< -55||t.x>85||t.z<376||t.z>451)continue
    const u=(t.x-x)*c+(t.z-z)*s,v=(t.z-z)*c-(t.x-x)*s
    if(u< -51||u>63||v< -8.63||v> -7.559)continue
    const i=trees.length
    trees.push({x:t.x,z:t.z,angle:i*.435,h:7.471+((i*1.874)%2.116),kind:[1,0,1,1,0,2][i%6]})
  }
  for(const [b,key] of [[west,'west'],[corner,'corner'],[east,'east']]){
    b.soviet=key
    b.color='#e8beb1'
    b.roof='#42514d'
    b.roofShape='hipped'
    b.levels=4
    b.h=13.7
  }
  corner.addr='проспект Гагарина, 1'
  corner.otherAddress=west.addr
  for(const d of corner.doors)for(const t of d.tenants)t.addr=corner.addr
  // The mapped shop node was inside the corner. Use the visible door
  // facing Gagarina, keeping the neighbouring pharmacy on its own door.
  const e=edge(corner.p,1),p=e.point(16.972)
  move(w.doors[977],localFrame(p.x,p.z,e.angle))
  const a=edge(east.p,3),v=edge(east.p,2)
  const rear=edge(east.p,5)
  const sides=[[-3.134,0],[-1.448,1.183],[1.448,1.183],[3.134,0]].map(([u,d])=>rear.point(27.78+u,d))
  for(let i=0;i<3;i++)barrier(sides[i],sides[i+1],.038,13.748)
  const gate=a.point(frontGate.u)
  for(const k of [-1,1])post(a.point(frontGate.u+k*frontGate.half,frontGate.depth),.07,2.729)
  awning(w,localFrame(gate.x,gate.z,a.angle),-2.321,2.321,0,2.144,2.591,3.719)
  awning(w,localFrame(gate.x,gate.z,a.angle),-2.147,2.147,2.011,2.142,2.089,2.644)
  const {front,side,first,last}=workSite
  const panels=east.hoarding=[]
  const fence=(a,b)=>{
    panels.push({a,b})
    barrier(a,b,.059,2.166)
  }
  fence(a.point(last,0),a.point(last,front))
  fence(a.point(last,front),a.point(first,front))
  fence(a.point(first,front),a.point(first,0))
  fence(a.point(6.693,0),a.point(6.693,front))
  fence(a.point(6.693,front),v.point(v.length+front,side))
  fence(v.point(v.length+front,side),v.point(.26,side))
  fence(v.point(.26,side),v.point(.26,0))
  // The old side doorway is within the construction frontage. It is
  // not a second functioning shop or a route to the courtyard.
  // A continuous strip of soil separates the two paved walks.
  reserve(at(-72.3,-3.381),at(78.3,-3.969),6.47)
  reserve(at(-72.3,-10.217),at(78.3,-10.808),2.28)
  reserve(at(-72.3,-7.77),at(-54.1,-7.77),3.97)
  reserve(at(66.1,-8.367),at(78.3,-8.367),3.67)
  reserve(at(74.1,-3.272),at(74.1,43.32),8.784)
  reserve(at(-69.671,-4.32),at(-69.671,17.521),14.277)
  reserve(at(-49.41,15.78),at(53.13,15.78),3.774)
  reserve(at(51.31,13.59),at(51.31,41.01),7.248)
}

// W108096015 split around service way W1214800274. The two sides of the
// tunnel differ by a few centimetres. Interpolate the jambs at the actual
// depth instead of assuming that the opening is a rectangle.
export function aperture(span,v){
  const p=span.p
  const x=p[4]+v*(p[6]-p[4]),z=p[5]+v*(p[7]-p[5])
  const dx=p[2]+v*(p[0]-p[2])-x,dz=p[3]+v*(p[1]-p[3])-z
  const r=Math.hypot(dx,dz)*.5
  return {x:x+dx*.5,z:z+dz*.5,r,c:dx/(2*r),s:dz/(2*r)}
}
export function courtyardCeiling(span,x,z,margin){
  const {a,dx,dz,scale}=span.lenina
  const v=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)*scale))
  const cross=aperture(span,v)
  const u=Math.abs((x-cross.x)*cross.c+(z-cross.z)*cross.s)+margin
  return span.base+(span.riseFactor??1)*Math.sqrt(Math.max(0,cross.r*cross.r-u*u))
}

export function leninaIndex(w){
  const east=w.buildings[6222],west=w.buildings[6223],side=w.buildings[6221],end=w.buildings[6220]
  const span=east?.spans?.[0]
  if(span?.p[0]!==144.4||west?.p[0]!==140||side?.p[0]!==96.3||end?.p[0]!==189.6)return
  const a=aperture(span,0),b=aperture(span,1),dx=b.x-a.x,dz=b.z-a.z
  span.lenina={a,dx,dz,scale:1/(dx*dx+dz*dz)}
  for(const block of [east,west,side,end]){
    block.lenina=true
    block.color='#e2d2b7'
    block.roof='#675c51'
    block.h=13.47
  }
  span.h=east.h
  const {move,reserve}=clearanceTools(w)
  // Keep the crossing itself at its surveyed node. On this angled corner
  // a post normal to the road landed in the middle of the pedestrian path.
  const signs=w.sites.leninaSigns=new Map()
  for(const q of w.layers.crossings.at(215.1,471.6)){
    if(q.x===215.1&&q.z===471.6)signs.set(q,{x:211.59,z:474.49,angle:Math.atan2(9.1,-3.7)})
  }
  const studio=w.doors[964]
  if(studio?.b===side){
    const edgeWest=edge(side.p,2),p=edgeWest.point(19.423)
    move(studio,localFrame(p.x,p.z,edgeWest.angle))
    side.otherAddress=east.addr
    for(const t of studio.tenants)t.addr=east.addr
  }
  for(const [house,i,width] of [[west,1,6.724],[east,1,6.84],[side,2,7.144],[end,0,6.259]]){
    const s=edge(house.p,i)
    reserve(s.point(-.012,width/2),s.point(s.length+.012,width/2),width)
  }
}
