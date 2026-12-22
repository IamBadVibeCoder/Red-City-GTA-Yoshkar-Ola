import {carriageway} from './lanes.js'
import { abs, atan2, cos, distance2 } from './math.js'

// Neighbouring heads form one intersection including divided roads. A
// local heading, instead of compass quadrants, handles diagonal streets.
export function coordinateLights(world) {
  const pending = new Set(world.lights)
  for (const light of pending) {
    const row = [light]
    pending.delete(light)
    let main = null
    for (let i = 0; i < row.length; ++i) {
      const current = row[i]
      const road = world.nearest(current.x, current.z, 18, s => s.r.drive && s.r.type !== 'service')?.s
      if(road&&carriageway(road))current.sweep=Math.max(4.8,road.r.width*.5-.25)
      current.axisYaw = road ? atan2(road.dx, -road.dz) : 0
      if (road && (!main || road.r.width > main.r.width)) main = road
      for (const other of pending) {
        if (distance2(current, other) < 38 * 38 && distance2(light, other) < 72 * 72) {
          row.push(other)
          pending.delete(other)
        }
      }
    }
    const primary = main ? atan2(main.dx, -main.dz) : 0
    const offset = Math.abs(Math.round(light.x * 2.7 + light.z * 1.9)) % 32
    for (const item of row) {
      item.primaryYaw = primary
      item.phase = offset
    }
  }
  if(world.crossings?.length)pairHeads(world)
}

// At a mid-block crossing OSM sometimes places one head on each side.
// Treating both as forward stop lines can leave a van waiting on the stripes.
const lines=new WeakMap(),throats=new WeakMap(),islands=new WeakMap()
function pairHeads(world){
  for(const a of world.lights){
    if(!lines.has(a)){
      let aligned,limit=9.6
      for(const q of world.near(a.x,a.z,limit,'crossings')){
        const d=Math.hypot(q.x-a.x,q.z-a.z)
        if(d>limit||d<1.6||abs(cos(a.axisYaw-atan2(q.x-a.x,a.z-q.z)))<.969)continue
        aligned=q
        limit=d
      }
      lines.set(a,aligned)
      // A head on the road node controls the edge of a wide junction.
      // Two heads at the ends of an island control opposite approaches.
      // Once a vehicle enters the junction, leave the far head to the
      // oncoming lane so a change of signal cannot trap it mid-turn.
      const point=world.nearest(a.x,a.z,.8,r=>r.r.drive)
      if(point){
        const {s,t}=point, node=t<s.len*.5?s.a:s.b
        if(node?.links?.filter(s=>s.r.drive).length>=3&&distance2(node,a)<.81){
          const roads=node.links.filter(b=>b.r.drive&&b.r.width>8.5)
          if(roads.length)throats.set(a,roads)
          for(const link of roads){
            if(link.r.oneway||link.len>31||link.len<7)continue
            const other=link.a===node?link.b:link.a
            const transverse=q=>q.r.drive&&q.r.oneway&&abs(q.dx*link.dz-q.dz*link.dx)>.81
            if(!node.links.some(transverse)||!other.links.some(transverse))continue
            const far=world.near(other.x,other.z,1,'lights').find(h=>distance2(h,other)<.81&&h.phase===a.phase)
            if(!far)continue
            const dir=node===link.a?1:-1
            islands.set(a,{u:dir*link.dx,v:dir*link.dz})
            break
          }
        }
      }
    }
    if(a.controlX!=null)continue
    for(const b of world.near(a.x,a.z,19,'lights')){
      const x=b.x-a.x,z=b.z-a.z
      const d=Math.hypot(x,z)
      if(b.controlX!=null||d<6||d>19||b.phase!==a.phase)continue
      const axis=atan2(x,-z)
      if(abs(cos(a.axisYaw-axis))<.977||abs(cos(b.axisYaw-axis))<.977)continue
      const middle={x:(a.x+b.x)*.5,z:(a.z+b.z)*.5}
      if(!world.near(middle.x,middle.z,2,'crossings').some(n=>distance2(middle,n)<1.77**2))continue
      a.controlX=x/d
      a.controlZ=z/d
      b.controlX=-a.controlX
      b.controlZ=-a.controlZ
      break
    }
  }
}

// One signal may serve both directions from one side of the road.
// The upstream reference is the first of the signal and its zebra.
export function stopReference(light,u,v,ahead){
  if(light.controlX!=null&&u*light.controlX+v*light.controlZ<-.26)return Infinity
  const split=islands.get(light)
  if(split&&split.u*u+split.v*v<-.77)return Infinity
  const mark=lines.get(light)
  let early=mark?Math.max(0,(light.x-mark.x)*u+(light.z-mark.z)*v):0
  const roads=throats.get(light)
  if(roads)for(const s of roads){
    if(abs(s.dx*v-s.dz*u)>.78)early=Math.max(early,Math.min(5,s.r.width*.5-2.95))
  }
  return ahead-early
}

export function signalAt(seconds, signal, axisYaw = signal.axisYaw ?? 0) {
  const cross = abs(cos(axisYaw - (signal.primaryYaw ?? signal.axisYaw ?? 0))) < Math.SQRT1_2
  const cycle = (seconds + (signal.phase ?? 0) + (cross ? 16 : 0)) % 32
  // 12 s go, 3 s clear and 1 s with the two approaches both stopped.
  return cycle < 12 ? 'green' : cycle < 15 ? 'amber' : 'red'
}
