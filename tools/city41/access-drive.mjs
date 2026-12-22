// Nominal NPC lanes plus actual cubic intersections. This is a geometric
// prefilter. A high score is a candidate for drive(), not a confirmed jam.
import {w,fixtures,stream,tiled,site,round,cause,dist,counts,store,along,location,driveable,laneAt,planTurn} from './access-core.mjs'
import cases from './access-cases.json' with {type:'json'}
const {runningLanes}=await import('../../src/life/lanes.js')
const {canFit}=await import('../../src/life/road-space.js')
const {vehicleWidth,vehicleLength}=await import('../../src/life/math.js')
const {makeCar}=await import('../../src/life/traffic.js')
const lorry=process.argv.includes('--lorry')
const local=process.argv.includes('--local')
const focus=process.argv.includes('--focus')?new Set(cases.flatMap(r=>[r[0],r[2]]).filter(Boolean)):null
const name=lorry?'heavy':'sedan'
const car=lorry?{variant:2,model:'bread'}:{variant:0}
const radius=vehicleWidth(car)*.51,reach=vehicleLength(car)*.5-.83
const life={world:w,cars:[],people:[],time:1,random:()=>.6,hooks:{fixture:(...a)=>fixtures.at(...a)}}
let lanes=0,probed=0,metres=0,moves=0,ceilings=0,tightest=Infinity
const collisions=[],headroom=[],bends=[],props=[],arches=new Map()
const drive=s=>driveable(s)&&(!lorry||s.freight>0)
const segments=w.segments.filter(s=>drive(s)&&(!local||dist(s.a,{x:3360,z:348})<200||dist(s.a,{x:2617,z:-632})<149)&&
   (!focus||focus.has(s.id)||s.a.links.some(q=>focus.has(q.id))||s.b.links.some(q=>focus.has(q.id))))
const pose=(s,t,dir,offset)=>({...along(s,t,offset*dir),yaw:Math.atan2(s.dx*dir,-s.dz*dir)})
function check(p,record,bend=false){
  probed++
  stream(p)
  const {x,z,yaw}=p
  // Two roads may share the same x,z. Let the vehicle heading identify
  // the tunnel or the bridge, exactly as roadPose does on spawning.
  const deck=w.roadDeck?.(x,z,undefined,yaw)
  car.ground=deck?.height(x,z)||0
  const ceiling=w.clearance(x,z,radius,car.ground)
  if(ceiling<Infinity){
    ceilings++
    if(!arches.has(record.s)||arches.get(record.s).clear>ceiling){
      arches.set(record.s,{...record,...site(p),clear:round(ceiling)})
    }
    tightest=Math.min(tightest,ceiling)
  }
  const withinCore=w.borderCore||w.extent
  if(Math.min(x-withinCore.left,z-withinCore.top,withinCore.right-x,withinCore.bottom-z)<reach+radius&&
     w.blocked(x,z,radius,0,true))return
  const dx=Math.sin(yaw),dz=-Math.cos(yaw)
  const prop=fixtures.at(x,z,radius*.92)
  if(prop&&prop.kind!=='barrier'){
    props.push({...record,...site(p),place:location(p),hit:{kind:prop.kind,object:prop.id}})
    return true
  }
  if(canFit(w,car,p,yaw))return false
  let hit
  for(const shift of [0,reach,-reach,reach/2,-reach/2]){
    const q={x:x+dx*shift,z:z+dz*shift}
    if(w.blocked(q.x,q.z,radius,0,true)){
      hit=cause(q,radius,true);break
    }
  }
  hit??={kind:ceiling<3.4?'ceiling':'deck'}
  const row={...record,...site(p),yaw:round(yaw),place:location(p),hit}
  if(hit.kind==='ceiling')headroom.push(row)
  else if(bend)bends.push(row)
  else collisions.push(row)
  return true
}

const carriageways=segments.map(s=>({s,...along(s,s.len/2)})).sort(tiled)
for(const {s} of carriageways){
  const profile=runningLanes(s)
  stream(s.a)
  for(const dir of s.r.oneway?[1]:[1,-1]){
    const offsets=profile?Array.from({length:profile.count},(_,i)=>profile.left+profile.w*i):[laneAt(life,s,dir)*dir]
    for(const offset of offsets){
      lanes++
      // Bumpers on consecutive short OSM nodes are checked on the actual
      // turning curve. Do not extrapolate straight beyond a sharp corner.
      const flank=Math.min(s.len*.452,reach+.34)
      const n=Math.max(1,Math.ceil((s.len-2*flank)/.62))
      const record={s:s.id,dir,road:s.r.name||s.r.type,offset:round(offset)}
      metres+=s.len
      for(let j=0;j<=n;j++){
        const p=pose(s,flank+(s.len-2*flank)*j/n,dir,offset)
        if(check(p,record))break
      }
    }
  }
}
console.error('Lane candidates',lanes,collisions.length,headroom.length,props.length)
const ends=segments.flatMap(s=>(s.r.oneway?[1]:[1,-1]).map(dir=>{
  const node=dir>0?s.b:s.a
  return {s,dir,node,x:node.x,z:node.z}
})).sort(tiled)
for(const {s,dir,node} of ends){
  stream(node)
  for(const next of node.links){
    if(next===s||!drive(next))continue
    const sign=next.a===node?1:-1
    if(sign<0&&next.r.oneway)continue
    const dot=dir*sign*(s.dx*next.dx+s.dz*next.dz)
    if(dot<(lorry?-.48:-.82))continue
    moves++
    const from=Math.min(s.len*.89,20)
    const c=Object.assign(makeCar(life,s,dir>0?s.len-from:from,dir,car.variant),car)
    if(lorry)c.route.freight=1
    planTurn(life,c.route,c,{s:next,dir:sign,dot})
    const record={s:s.id,dir,to:next.id,sign,road:s.r.name||s.r.type,out:next.r.name||next.r.type,dot:round(dot)}
    const points=c.route.points
    for(let i=0;i<points.length;i++){
      const p=points[i],a=points[i-1]||{x:p.x-dir*s.dx,z:p.z-dir*s.dz},b=points[i+1]||{x:p.x+sign*next.dx,z:p.z+sign*next.dz}
      const yaw=p.yaw??Math.atan2(b.x-a.x,a.z-b.z)
      if(check({...p,yaw},record,true))break
    }
  }
}
const summary={name,segments:segments.length,lanes,metres:Math.round(metres),moves,probed,ceilings,tightest,arches:arches.size,
  lineHits:collisions.length,lineKinds:counts(collisions),bends:bends.length,turnKinds:counts(bends),headroom:headroom.length,
  props:props.length,propKinds:counts(props)}
console.log(summary)
store('drive-'+name+(local?'-local':focus?'-focus':''),{summary,collisions,bends,props,headroom,arches:[...arches.values()]})
