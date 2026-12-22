import extras from './wire-links41.json' with {type:'json'}
import {roadChunks} from '../render/road-tiles.js'
import {streetlightStations,streetlightOffset} from '../geo/standard.js'
import { transitLines, wireAnchor } from '../life/transit.js'

// The line and the world PBF use identical decimetre points. Several
// services share each edge. Draw that pair of contact wires only once.
const key = (x,z) => Math.round(x*10)*1_000_000 + Math.round(z*10)
const heads=new Map(),edges=new WeakMap(),turns=new Map(),cells=new Map()
// Driving and public transport both use the same wire geometry.
// Initialise on first use, after the transit routes have loaded.
function indexWires(){
  if(heads.size)return
  for(const line of transitLines){
    const sections=line.sections
    for(const [i,s] of sections.entries()){
      const k=key(s.x,s.z),dest=key(s.x+s.u*s.len,s.z+s.v*s.len)
      if(!heads.has(k))heads.set(k,new Map())
      if(!heads.get(k).has(dest))heads.get(k).set(dest,[])
      const entries=heads.get(k).get(dest)
      entries.push({line,s})
      edges.set(s,{entries,previous:sections.at(i-1),next:sections[(i+1)%sections.length]})
    }
  }
  for(const [a,b,x,z] of extras.extra){
    const from=heads.get(x)?.get(z)
    if(!from)continue
    if(!turns.has(a))turns.set(a,new Map())
    if(!turns.get(a).has(b))turns.get(a).set(b,[])
    turns.get(a).get(b).push(from)
    const s=from[0].s,x1=s.x+s.len*s.u,z1=s.z+s.len*s.v
    for(let i=Math.floor((Math.min(s.x,x1)-22)/32);i<=Math.floor((Math.max(s.x,x1)+22)/32);i++)
      for(let j=Math.floor((Math.min(s.z,z1)-22)/32);j<=Math.floor((Math.max(s.z,z1)+22)/32);j++){
        const cell=i*10000+j
        if(!cells.has(cell))cells.set(cell,[])
        cells.get(cell).push(from)
      }
  }
}

// A route-specific turn can cut across several OSM approach segments.
// Draw it once on the nearest streamed road. It has its own conductor
// endpoints, independent of the street edge which owns that tile.
function wiresAt(world,road){
  const a=key(road.a.x,road.a.z),b=key(road.b.x,road.b.z)
  const one=heads.get(a)?.get(b),two=heads.get(b)?.get(a)
  const more=world.sourceSha256===extras.source&&turns.get(a)?.get(b)
  if(one||two||more)return more?[one,two,...more]:[one,two]
}

export const contactHeight=5.394
export const poleReach=6.644,shoeHeight=.034
const maps=new WeakMap()
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<.86
function coordinates(world,entries){
  let wires=maps.get(world)
  if(!wires)maps.set(world,wires=new WeakMap())
  let choices=wires.get(entries)
  if(!choices){
    const unique=[],service=new WeakMap()
    for(const {line,s} of entries){
      const a=wireAnchor(world,line,s.start),b=wireAnchor(world,line,s.start+s.len)
      // A turning service may leave a shared street at a different
      // angle. Split the conductors before a junction rather than
      // forcing every turning pole onto the through service.
      let pair=unique.find(q=>near(a,q.a)&&near(b,q.b))
      if(!pair){
        const side=(p,k)=>({x:p.x+k*.338*Math.cos(p.yaw),z:p.z+k*.338*Math.sin(p.yaw)})
        pair={a,b,spans:[-1,1].map(k=>({a:side(a,k),b:side(b,k)}))}
        unique.push(pair)
      }
      service.set(s,pair)
    }
    choices={unique,service}
    wires.set(entries,choices)
  }
  return choices
}
function span(world,section,slot){
  return coordinates(world,edges.get(section).entries).service.get(section).spans[slot]
}

// Connect the nearest portions of two wire spans. A common street can
// begin several metres before a turning service actually meets it. Using
// its first endpoint unconditionally would send the shoes backwards.
function toward(a,b,p){
  const dx=b.x-a.x,dz=b.z-a.z
  const t=((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)
  if(t<=0)return a
  return {x:a.x+dx*Math.min(.495,t),z:a.z+dz*Math.min(.495,t)}
}

function join(left,right){
  left.links??=new WeakMap()
  let link=left.links.get(right)
  if(!link){
    let a=left.b,b=right.a
    if((a.x-b.x)**2+(a.z-b.z)**2>.025**2){
      for(let i=0;i<5;i++){
        b=toward(right.a,right.b,a)
        a=toward(left.b,left.a,b)
      }
    }
    link={a,b}
    left.links.set(right,link)
  }
  return link
}

// Use the same two conductors and short junction links as the tile
// renderer. The transverse support cables never supply traction.
function junction(world,s,i){
  const q=join(span(world,edges.get(s).previous,i),span(world,s,i))
  const squared=(q.a.x-q.b.x)**2+(q.a.z-q.b.z)**2
  if(squared>.025**2&&squared<=9**2)return q
}

// Only queried for a player-controlled trolley. Each result covers
// another 8 m of driving, including the lateral offset of the wires.
export function localConductors(world,x,z){
  indexWires()
  const tracks=[[],[]],seen=new Set()
  if(!world?.near||!world.nearest)return tracks
  function add(wire,slot){
    if(!wire||seen.has(wire))return
    seen.add(wire)
    const {a,b}=wire
    if(Math.max(a.x,b.x)<x-16||Math.min(a.x,b.x)>x+16||
       Math.max(a.z,b.z)<z-16||Math.min(a.z,b.z)>z+16)return
    const path=wireProfile(world,a,b)
    if(!path)tracks[slot].push(wire)
    else for(let j=1;j<path.length;j++)tracks[slot].push({a:path[j-1],b:path[j]})
  }
  function connect(entries){
    if(!entries||seen.has(entries))return
    seen.add(entries)
    for(const pair of coordinates(world,entries).unique){
      add(pair.spans[0],0)
      add(pair.spans[1],1)
    }
    for(const {s} of entries)for(let k=0;k<2;k++)add(junction(world,s,k),k)
  }
  for(const s of world.near(x,z,27,'segments')){
    if(!s.r.drive||!s.r.bridge&&!s.r.passage&&['earth','gravel'].includes(s.r.surface))continue
    for(const part of roadChunks(s))for(const entries of wiresAt(world,part)||[])connect(entries)
  }
  if(world.sourceSha256===extras.source){
    const cell=Math.floor(x/32)*10000+Math.floor(z/32)
    for(const entries of cells.get(cell)||[])connect(entries)
  }
  return tracks
}

export function contactWire(world,section,slot){
  indexWires()
  const edge=edges.get(section)
  if(!edge)return
  const wire=span(world,section,slot)
  wire.services??=new WeakMap()
  let part=wire.services.get(section)
  if(!part){
    const {previous,next}=edge
    const a=join(span(world,previous,slot),wire).b
    const b=join(wire,span(world,next,slot)).a
    part={a,b}
    wire.services.set(section,part)
  }
  return part
}

// Both the renderer and collector sample this exact polyline. OSM
// sometimes represents an entire arched bridge as a single segment.
const profiles=new WeakMap()
export function wireProfile(world,a,b){
  if(!world.roadDeck)return null
  let neighbours=profiles.get(a)
  if(!neighbours)profiles.set(a,neighbours=new WeakMap())
  const cached=neighbours.get(b)
  if(cached!==undefined)return cached
  const dx=b.x-a.x,dz=b.z-a.z
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/6))
  let path=null
  for(let i=0;i<=steps;i++){
    const t=i/steps,x=a.x+dx*t,z=a.z+dz*t
    const road=world.roadDeck(x,z)
    if(!road)continue
    path=[]
    for(let j=0;j<=steps;j++){
      const u=j/steps,x=a.x+dx*u,z=a.z+dz*u
      path.push({x,z,h:road.height(x,z)})
    }
    break
  }
  neighbours.set(b,path)
  return path
}

function raisedCable(world,batch,a,b){
  const path=wireProfile(world,a,b)
  if(!path){
    // Share the contact height at each intermediate bend of the hillside.
    const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/20)
    let last=a
    for(let i=1;i<=n;i++){
      const end=i===n?b:{x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}
      cable(batch,last,end,contactHeight,.031)
      last=end
    }
    return
  }
  const half=.0155,dark=0x303138
  for(let i=1;i<path.length;i++){
    const start=path[i-1],end=path[i]
    const dx=end.x-start.x,dz=end.z-start.z
    const width=half/(Math.hypot(dx,dz)||1)
    const u=dx*width,v=dz*width
    const h=contactHeight+start.h,k=contactHeight+end.h
    batch.quad(dark,[start.x+v,h,start.z-u],[start.x-v,h,start.z+u],
      [end.x-v,k,end.z+u],[end.x+v,k,end.z-u])
    batch.quad(dark,[start.x,h-half,start.z],[end.x,k-half,end.z],
      [end.x,k+half,end.z],[start.x,h+half,start.z])
  }
}

function cable(batch,a,b,y,width) {
  const dark=0x303138
  // Two crossed strips give the wire thickness along the street and
  // directly overhead. They reuse the tile's untextured surface.
  batch.strip(dark,a.x,a.z,b.x,b.z,width,y)
  const half=width*.5
  batch.quad(dark,[a.x,y-half,a.z],[b.x,y-half,b.z],
    [b.x,y+half,b.z],[a.x,y+half,a.z])
}

export function trolleyWires(g,road) {
  indexWires()
  const list=wiresAt(g.world,road)
  if(!list)return
  const batch=g.use('plain')
  for(const entries of list){
    if(!entries)continue
    for(const pair of coordinates(g.world,entries).unique){
      for(const q of pair.spans)raisedCable(g.world,batch,q.a,q.b)
    }
    const seen=new Set()
    for(const {s} of entries)for(let i=0;i<2;++i){
      const q=junction(g.world,s,i)
      if(!q||seen.has(q))continue
      raisedCable(g.world,batch,q.a,q.b)
      seen.add(q)
    }
  }
  // Match the spacing of the streetlight brackets on ordinary roads.
  if (road.r.bridge||road.r.passage||road.r.type==='service'||road.r.type==='track')return
  const source=road.source||road
  for(const station of streetlightStations(source)) {
    const t=station-(road.offset||0)
    if(t<0||t>=road.len)continue
    const off=streetlightOffset(source,station)
    const x=road.a.x+t*road.dx,z=road.a.z+t*road.dz
    const start={x:x-road.dz*off,z:z+road.dx*off}
    if(g.world.onTurnPad?.(start.x,start.z,.35)||g.world.blocked?.(start.x,start.z,.12)||
       g.world.riverBank?.(start.x,start.z)<-.08)continue
    const lane=g.world.nearest(start.x,start.z,12)
    if (!lane||lane.d<=lane.s.r.width*.5+.32) continue
    let far=off
    for(const entries of list){
      if(!entries)continue
      for(const {a,b} of coordinates(g.world,entries).unique){
        const depth=(b.x-a.x)*road.dx+(b.z-a.z)*road.dz
        if(Math.abs(depth)<.02)continue
        const ratio=((x-a.x)*road.dx+(z-a.z)*road.dz)/depth
        if(ratio<-.08||ratio>1.08)continue
        const x0=a.x+(b.x-a.x)*ratio,z0=a.z+(b.z-a.z)*ratio
        const outside=(z0-z)*road.dx-(x0-x)*road.dz-Math.sign(off)*.43
        if(Math.abs(outside)>road.r.width*.5+2)continue
        if(Math.abs(outside-off)>Math.abs(far-off))far=outside
      }
    }
    if(far===off)continue
    const end={x:x-road.dz*far,z:z+road.dx*far}
    const height=g.world.roadDeck?.(x,z)?.height(x,z)||0
    cable(batch,start,end,5.439+height,.046)
    batch.box(0x485251,end.x,5.411+height,end.z,.133,.085,.133)
  }
}

// Intersect the actual trolley tile polylines, not the road axis. A
// divided road has two map segments, and routes can share a wire pair.
export function contactDrops(world,a,b){
  indexWires()
  const u=b.x-a.x,v=b.z-a.z
  const length=Math.hypot(u,v)
  const out=[]
  const segments=world.near((a.x+b.x)*.5,(a.z+b.z)*.5,length*.5+9,'segments')
  for(const s of segments){
    if(!s.r.drive)continue
    for(const part of roadChunks(s))for(const entries of wiresAt(world,part)||[]){
      if(!entries)continue
      for(const pair of coordinates(world,entries).unique)for(const edge of pair.spans){
        const dx=edge.b.x-edge.a.x,dz=edge.b.z-edge.a.z
        const cross=u*dz-v*dx
        if(Math.abs(cross)<.01)continue
        const x=edge.a.x-a.x,z=edge.a.z-a.z
        const t=(x*dz-z*dx)/cross,f=(x*v-z*u)/cross
        if(t<=0||t>=1||f<0||f>1||out.some(q=>Math.abs(q.t-t)*length<.032))continue
        const profile=wireProfile(world,edge.a,edge.b)
        let y=contactHeight
        if(profile){
          const k=(profile.length-1)*f
          const i=Math.min(Math.floor(k),profile.length-2)
          y+=profile[i].h+(profile[i+1].h-profile[i].h)*(k-i)
        }
        out.push({x:a.x+u*t,z:a.z+v*t,t,y})
      }
    }
  }
  return out.sort((a,b)=>a.t-b.t)
}
