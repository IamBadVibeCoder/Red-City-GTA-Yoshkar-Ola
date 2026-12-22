// Access checks for breakable enclosures. Never open a section for a
// favourable result. Compare direct approaches with and without new panels.
import {World} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {yardTile,splitRow} from '../src/geo/yard-lines.js'
import {gap} from '../src/life/math.js'
import {specs} from '../src/destruction.js'
import raw from '../public/data/world.json' with {type:'json'}
import rows from '../src/geo/yard-lines.json' with {type:'json'}

const w=new World(raw)
if(!w.layers.plotFence.frontage)throw Error('Yard layer not attached to this world')
const grid=new w.layers.fixed.constructor(),counts=[0,0,0,0]
const half=specs.picket[1]/2
const radius=.36
const collisions=[],bounds=[Infinity,Infinity]
const segmentGap=(x,z,g)=>{
  const u=x-g.a.x,v=z-g.a.z,t=Math.min(g.len,Math.max(0,u*g.dx+v*g.dz))
  return Math.hypot(u-t*g.dx,v-t*g.dz)
}
for(const k of Object.keys(rows.tiles)){
  const ix=Math.round(+k/65536),iz=+k-ix*65536
  for(const row of yardTile(ix,iz))for(const p of splitRow(row)){
    const {x,z,width,angle}=p
    counts[p.origin]++
    p.u=Math.cos(angle)
    p.v=Math.sin(angle)
    grid.insert(p,x,z,x,z,2.7)
    // A disc around each entire panel gives a conservative lower bound
    // on the separation from each nearby road or mapped footway edge.
    for(const g of w.layers.segments.around(x,z,17)){
      const d=segmentGap(x,z,g)-g.r.width/2-Math.hypot(width/2,half)
      if(d<radius)collisions.push({x,z,road:g.id,d})
      const j=g.r.drive?0:1
      bounds[j]=Math.min(bounds[j],d)
    }
  }
}

function touches(p,x,z){
  const u=x-p.x,v=z-p.z,c=p.u??Math.cos(p.angle),s=p.v??Math.sin(p.angle)
  const dx=Math.max(0,Math.abs(c*u+s*v)-p.width*.5),dz=Math.max(0,Math.abs(c*v-s*u)-half)
  return dx*dx+dz*dz<radius*radius
}
function blocked(x,z,added){
  if(added)return grid.at(x,z).some(p=>touches(p,x,z))
  return w.blocked(x,z,radius)||w.layers.plotFence.frontage.at(x,z).some(p=>touches(p,x,z))
}
function cut(a,b,added){
  const steps=Math.max(1,Math.ceil(gap(a,b)/.19))
  for(let i=0;i<=steps;i++){
    const x=a.x+(b.x-a.x)*i/steps,z=a.z+(b.z-a.z)*i/steps
    if(blocked(x,z,added))return true
  }
  return false
}
function connected(a,b,added=true){
  if(blocked(a.x,a.z,false)||blocked(b.x,b.z,false))return false
  if(added&&(blocked(a.x,a.z,true)||blocked(b.x,b.z,true)))return false
  // A 44 cm cardinal step cannot tunnel through a panel expanded by
  // a walker's radius on each side. Bound the detour to the local block.
  const range=Math.min(48,gap(a,b)+16),queue=[a],seen=new Set()
  for(let i=0;i<queue.length;i++){
    const p=queue[i]
    if(gap(p,b)<.44&&(!added||!cut(p,b,true))&&!cut(p,b,false))return true
    for(let j=0;j<4;j++){
      const x=p.x+(j===0?.44:j===1?-.44:0),z=p.z+(j===2?.44:j===3?-.44:0)
      const key=Math.round(x*100)*1e7+Math.round(z*100)
      if(seen.has(key))continue
      seen.add(key)
      if(Math.hypot(a.x-x,a.z-z)>range||added&&blocked(x,z,true)||blocked(x,z,false))continue
      queue.push({x,z})
    }
  }
  return false
}
const obstructed=[],entrances=[]
let doors=0,plots=0,gates=0,inner=0,straight=0,around=0,unaffected=0
let detours=0,blockedBefore=0
function existing(b,from,to,part){
  if(connected(from,to)){detours++;return}
  if(connected(from,to,false))obstructed.push({x:b.x,z:b.z,id:b.id,part})
  else{
    blockedBefore++
    if(process.argv.includes('--detail'))console.log(JSON.stringify({id:b.id,part,x:b.x,z:b.z,existing:true}))
  }
}
for(const d of w.doors){
  const route=approachPath(w,d)
  if(!route)continue
  doors++
  let a=d.porch||d
  for(const b of route.path){
    if(cut(a,b,true)){entrances.push({id:d.id,...b});break}
    a=b
  }
}
for(const b of w.buildings)if(b.plot){
  plots++
  const p=b.plot,x=-Math.sin(p.angle),z=Math.cos(p.angle)
  const yard={x:p.x+x*.82,z:p.z+z*.82},gate={x:p.x+x*p.offset,z:p.z+z*p.offset}
  if(!grid.around(gate.x,gate.z,48).length){unaffected++;continue}
  const street=w.nearest(gate.x,gate.z,44)
  if(!street)continue
  if(cut(yard,gate,false)){existing(b,yard,gate,'yard');continue}
  inner++
  if(cut(yard,gate,true)){
    obstructed.push({x:p.x,z:p.z,id:b.id,part:'yard'})
    continue
  }
  if(cut(gate,street,false)){existing(b,gate,street,'road');continue}
  gates++
  if(!cut(gate,street,true))straight++
  else if(connected(gate,street))around++
  else obstructed.push({x:p.x,z:p.z,id:b.id,part:'road'})
}
const result={counts,bounds,doors,plots,unaffected,inner,gates,straight,around,detours,blockedBefore,obstructed:obstructed.length,
  entrances:entrances.length,collisions:collisions.length}
console.log(JSON.stringify(result))
for(const row of [...collisions,...entrances,...obstructed].slice(0,20))console.log(JSON.stringify(row))
if(obstructed.length||entrances.length||collisions.length)process.exitCode=1
