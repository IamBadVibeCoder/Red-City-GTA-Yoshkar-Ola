import {courtApron} from './court-aprons.js'

// The OSM grandstand polygons follow the *front* of the seating and
// the outside wall. Only a narrow strip at the rear is a solid building.
export const arena={x:-909.51,z:-813.64,angle:1.14132,half:51.5,side:34.5,run:42.195,radius:36.5,lanes:8,lane:1.22}
const c=Math.cos(arena.angle),s=Math.sin(arena.angle)
export function fieldPoint(u,v){
  return {x:arena.x+c*u-s*v,z:arena.z+s*u+c*v}
}
// The correction includes the strip of grass just beyond the touchline.
export function pitchFootprint(w){
  const area=w.areas[1340]
  if(area?.type!=='pitch'||area.p[0]!==-918.7||area.p[1]!==-750.4)return
  const x=arena.half+.61,z=arena.side+.47
  area.p=[[x,z],[x,-z],[-x,-z],[-x,z]].flatMap(([u,v])=>{
    const p=fieldPoint(u,v)
    return [p.x,p.z]
  })
}
export function localField(x,z){
  const a=x-arena.x,b=z-arena.z
  return {u:c*a+s*b,v:c*b-s*a}
}
export const nearArena=(x,z)=>x> -1042&&x< -793&&z> -932&&z< -685
export function arenaSurface(x,z){
  if(!nearArena(x,z))return null
  const {u,v}=localField(x,z),a=Math.abs(u),b=Math.abs(v)
  if(a<arena.half+.6&&b<arena.side+.46)return 'grass'
  if(Math.hypot(Math.max(0,a-42),b)<52||a<60&&v>46&&v<68)return 'tar'
  if(a<41&&v>=89&&x>=-1007&&v<=117)return 'stone'
  return null
}
export function inBowl(x,z){
  const {u,v}=localField(x,z)
  return Math.hypot(Math.max(0,Math.abs(u)-45),v)<63||
    v>30&&v<89&&Math.abs(u)<94&&Math.hypot(Math.max(0,Math.abs(u)-40),v)<90
}
function line(p,indices){
  let d=0,last
  return indices.map(i=>{
    const x=p[2*i],z=p[2*i+1]
    if(last)d+=Math.hypot(x-last.x,z-last.z)
    return last={x,z,d}
  })
}
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t})
function sample(row,t){
  const d=t*row.at(-1).d
  let i=1
  while(i+1<row.length&&d>row[i].d)i++
  const a=row[i-1],b=row[i]
  return mix(a,b,(d-a.d)/(b.d-a.d))
}
function shape(points,box){
  const p=points.flatMap(({x,z})=>[x,z])
  return {p,...box(p)}
}
export function sectionPoint(q,f,t){
  const x=q.a.x+f*q.ux+t*(q.vx+f*q.kx),z=q.a.z+f*q.uz+t*(q.vz+f*q.kz)
  return {x,z}
}
const sequence=(a,b)=>Array.from({length:Math.abs(b-a)+1},(_,i)=>a+i*Math.sign(b-a))
export const dugouts=[[-31,-21],[-19.5,-11],[13,21.5],[23,33]]
export const towers=[[-62,-59],[62,-59],[-56,79],[60,81]]
export const fieldFence=[[-63,-35],[-9,-1],[7,11],[36,63]]
export const screenPositions=[[-101,9],[102,-7]]
// On the flanks of the bowl the upper concourse ends in a parapet.
export const openEnds=[ [11824,19,20],[11824,9,8],[11828,0,46],[11828,20,21] ]
export function endProfile(b,i,j){
  const pos=(k)=>({x:b.p[k*2],z:b.p[k*2+1]})
  const a=pos(i),d=pos(j)
  const west=b.stadiumStand==='west'
  const h=west?5.68:4.296,t=west?.676:.721
  return {a,d,h,t,at:f=>mix(a,d,f)}
}
export function indexArena(w,box){
  if(!w.sites.frontier42||w.doors.length!==8259)return
  const west=w.buildings[11824],east=w.buildings[11828],door=w.doors[1405]
  if(door?.b!==west||!door||west.p.length!==44||east?.p.length!==94||door.tenants[0]?.type!=='stadium')return
  const parts=[],bins=new Map(),key=(x,z)=>Math.floor(x/16)*2048+Math.floor(z/16)
  w.sites.druzhba={parts,bins,key}
  // The straight part at the front of the west stand contains the entry
  // from the changing rooms. Leave a gap all the way up to the press box.
  const gate={id:w.doors.length,x:west.p[28],z:west.p[29],nx:s,nz:-c,b:west,
    tenants:[door.tenants[0]],alternate:door.id,exitLabel:'К игровому полю',fieldEntrance:true}
  door.exitLabel='К улице Машиностроителей'
  west.doors.push(gate)
  w.doors.push(gate)
  w.layers.doors.insert(gate,gate.x,gate.z)
  if(w.coverage)w.coverage.entrances++
  for(const b of [east,west]){
    b.stadiumStand=b===west?'west':'east'
    b.h=b===west?13.5:9.55
    b.groundWings=[]
  }
  function section(b,name,front,back,aisles,origin=0){
    const W=b===west,main=name==='press',a=line(b.p,front),d=line(b.p,back)
    const length=a.at(-1).d,offset=main?a[1].d:origin||length/2
    const stops=[...a.map(p=>p.d),...d.map(p=>p.d*length/d.at(-1).d)]
    for(const mid of aisles){
      const h=main&&mid===0?2.54:1.09
      stops.push(offset+mid-h,offset+mid+h)
    }
    const cuts=stops.filter(v=>v>=0&&v<=length).sort((a,b)=>a-b)
      .filter((v,i,r)=>i===0||v-r[i-1]>.001)
    for(let i=1;i<cuts.length;i++){
      const left=cuts[i-1],right=cuts[i],u0=left-offset,u1=right-offset,u=(u0+u1)/2
      const A=sample(a,left/length),B=sample(a,right/length),C=sample(d,right/length),D=sample(d,left/length)
      const passage=main&&Math.abs(u)<2.54
      const aisle=passage||aisles.some(k=>Math.abs(k-u)<1.09)
      const q={...shape([A,B,C,D],box),a:A,ux:B.x-A.x,uz:B.z-A.z,vx:D.x-A.x,vz:D.z-A.z,
        kx:C.x-D.x-B.x+A.x,kz:C.z-D.z-B.z+A.z,name,west:W,main,u0,u1,passage,aisle,
        rows:W?16:12,rise:W?.355:.358,depth:W?.676:.721,wall:W?.806:.902,
        height:main?9.94:W?6.72:8.83}
      // Pitch measured across the middle of the rake, since the rear
      // circumference is greater. The resulting 12,500 shells include
      // the blue centre section and both the curved ends.
      q.seats=aisle?0:Math.max(1,Math.round(Math.hypot(q.ux+q.kx*.34,q.uz+q.kz*.34)/(W?.466:.458)))
      if(passage)q.wall=0
      parts.push(q)
      const wall=shape([sectionPoint(q,0,q.wall),sectionPoint(q,1,q.wall),C,D],box)
      wall.h=q.height
      b.groundWings.push(wall)
      if(!W){
        const roof=shape([sectionPoint(q,0,-.06),sectionPoint(q,1,-.06),C,D],box)
        roof.base=8.67
        roof.h=9.54
        w.layers.ceilings.insert(roof,roof.left,roof.top,roof.right,roof.bottom,5)
      }
      for(let x=Math.floor(q.left/16);x<=Math.floor(q.right/16);x++)
        for(let z=Math.floor(q.top/16);z<=Math.floor(q.bottom/16);z++){
          const k=x*2048+z
          if(!bins.has(k))bins.set(k,[])
          bins.get(k).push(q)
        }
    }
  }
  section(west,'westNorth',sequence(19,15),[20,21,0,1],[-25,-11,11,25])
  section(west,'press',[15,14,13],[1,4],[-16,0,16])
  section(west,'westSouth',sequence(13,9),[4,5,6,7,8],[-25,-9,9,25])
  section(east,'north',sequence(0,10),sequence(46,34),[-46,-28,-10,8,26,44])
  section(east,'mariel',[10,11],[34,33],[-45,-25.5,25.5,45])
  section(east,'south',sequence(11,20),sequence(33,21),[-46,-28,-10,8,26,44])
  const facade=shape([1,2,3,4].map(i=>({x:west.p[2*i],z:west.p[2*i+1]})),box)
  facade.h=10.16
  west.groundWings.push(facade)
  function rail(a,b,r,top){
    const len=Math.hypot(b.x-a.x,b.z-a.z)
    const segment={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    w.layers.fixed.insert({s:segment,r,top,druzhba:true},a.x,a.z,b.x,b.z,r+5)
  }
  for(const [id,i,j] of openEnds){
    const {a,d,h}=endProfile(w.buildings[id],i,j)
    rail(a,d,.064,h+1.013)
  }
  for(const [a,b] of dugouts)rail(fieldPoint(a,51.9),fieldPoint(b,51.9),.67,2.185)
  for(const [a,b] of fieldFence)rail(fieldPoint(a,54.1),fieldPoint(b,54.1),.05,1.08)
  for(const [u,v] of towers){
    const p=fieldPoint(u,v)
    w.layers.fixed.insert({...p,r:.72,top:34,druzhba:true},p.x,p.z,p.x,p.z,6)
  }
  // The portico projects into the plaza. Match its columns to the glass doors.
  for(const u of columnPositions){
    const p=facadePoint(west,u,1.34)
    w.layers.fixed.insert({...p,r:.435,top:8.26,druzhba:true},p.x,p.z,p.x,p.z,6)
  }
  // The colonnade, both side paths and the two accessible corners
  // form one continuous paved apron with the arch on the boulevard.
  const path=points=>points.flatMap(([u,v])=>{
    const p=fieldPoint(u,v)
    return [p.x,p.z]
  })
  const apron=path([[-9.282,102.977],[-12.801,129.49],[-26,132],[-85,73],[-93,62],[-103,46],
    [-113,61],[-119,50],[-103,25],[-86,24],[-68,45],[-77,67],[-48,78],[-25,84],
    [36,83],[57,79],[78,70],[74,47],[86,23],[104,26],[109,39],[102,59],[94,69],[24,123],[23.63,118.05]])
  courtApron(w,{p:apron,material:'stone',access:false})
  return gate
}
export const columnPositions=Array.from({length:14},(_,i)=>(i-6.5)*3.91)
export function facadePoint(b,u,v){
  const [x,z,X,Z]=b.p.slice(4,8),l=Math.hypot(X-x,Z-z)
  return {x:(x+X)/2+((X-x)*u-(Z-z)*v)/l,z:(z+Z)/2+((Z-z)*u+(X-x)*v)/l}
}
// Invert the same bilinear patch used to build the rows. The straight
// and curved sectors share their end profiles, including the landings.
export function terraceAt(w,x,z){
  const a=w.sites.druzhba
  if(!a||!nearArena(x,z))return
  const rows=a.bins.get(a.key(x,z))
  if(!rows)return
  for(const q of rows){
    if(x<q.left||x>q.right||z<q.top||z>q.bottom)continue
    let f=.5,t=.5
    for(let j=0;j<4;j++){
      const ax=q.ux+t*q.kx,az=q.uz+t*q.kz,bx=q.vx+f*q.kx,bz=q.vz+f*q.kz
      const dx=x-q.a.x-f*q.ux-t*bx,dz=z-q.a.z-f*q.uz-t*bz
      const det=ax*bz-az*bx
      if(Math.abs(det)<.00001)break
      f+=(dx*bz-dz*bx)/det
      t+=(dz*ax-dx*az)/det
    }
    if(f<-.00001||f>1.00001||t<-.00001||t>1.00001)continue
    const row=Math.min(q.rows,Math.max(0,t*q.rows/q.depth))
    return {q,f,t,row,floor:row*q.rise}
  }
}
export function terraceHit(w,x,z,ground,vehicle,rayHeight){
  const p=terraceAt(w,x,z)
  if(!p)return false
  const {q,t,row,floor}=p
  if(t>q.wall||q.passage)return false // rear walls handled by the footprint
  if(rayHeight)return rayHeight<floor||(!q.aisle&&row<q.rows&&row%1>.5&&rayHeight<floor+.67)
  if(vehicle||Math.abs(ground-floor)>.52)return true
  return !q.aisle&&row<q.rows&&row%1>.60
}
