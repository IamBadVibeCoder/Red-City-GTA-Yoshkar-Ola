// Service pins store only scalar identifiers. Road waypoints belong to
// this copy of the world and are resolved again after loading a save.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

export function lanes(row){
  const d=row.door
  if(!d)return
  if(row.type==='fuel')return d.fuelPumps
  if(row.type==='car_wash'&&d.carWash)return d.carWashes||[d.carWash]
}
export function servicePin(entry,player){
  const points=lanes(entry)
  if(!points)return
  const lane=entry.lane??(player?.car?1:0)
  const p=points[lane-1]
  if(!p)return
  const site=entry.door.id
  const name=entry.type==='fuel'?'Колонка ':'Бокс '
  return {x:p.x,z:p.z,yaw:p.yaw,service:entry.type,site,lane,label:entry.label+' · '+name+lane}
}
export function laneAt(w,p){
  if(!p?.service||!(p.lane>0))return
  const door=w.doors[p.site]
  const lane=lanes({door,type:p.service})?.[p.lane-1]
  if(lane&&distance(p,lane)<.1)return lane
}

// Turn from a drivable segment into the actual aisle. Connecting the
// nearest road directly to the centre would often go through a wall.
export function driveways(world,p){
  const lane=laneAt(world,p)
  if(!lane)return
  const options=[]
  const {main,component}=world.network
  for(const leg of lane.approaches||[]){
    if(!leg?.length)continue
    const a=leg[0],s=world.segments[a.road]
    if(!s?.r.drive||component[s.a.id]!==main)continue
    const t=Math.max(0,Math.min(s.len,(a.x-s.a.x)*s.dx+(a.z-s.a.z)*s.dz))
    const entry={s,dir:a.dir,x:s.a.x+t*s.dx,z:s.a.z+t*s.dz,t,d:0}
    const path=[entry,...leg.slice(1)]
    if(distance(path.at(-1),p)>.001)path.push({x:p.x,z:p.z})
    options.push(path)
  }
  return options
}

export function remaining(w,start,options){
  let cost=Infinity,result
  for(const path of options){
    let rest=0
    for(let i=path.length-1;i>=0;i--){
      const q=path[i],gap=distance(q,start)
      if(i+1<path.length)rest+=distance(path[i+1],q)
      if(gap>3.18||gap*4+rest>=cost)continue
      const x=start.x-q.x,z=start.z-q.z
      if(gap>.56&&[.25,.5,.75,1].some(v=>w.blocked(q.x+x*v,q.z+z*v,.93,0)))continue
      result=[start,...path.slice(i)]
      cost=gap*4+rest
    }
  }
  return result
}
// An island may be approachable from a blind service alley if the player
// is already in it. A route across the city must not spend a full graph
// search trying to approach the same island by driving through it first.
const reaches=new WeakMap()
export function reachableEntry(from,to){
  let directions=reaches.get(to.s)
  if(!directions){directions=new Map();reaches.set(to.s,directions)}
  if(!directions.has(to.dir)){
    const nodes=[to.dir>0?to.s.a:to.s.b],seen=new Set(nodes)
    for(let i=0;i<nodes.length&&nodes.length<96;i++){
      const n=nodes[i]
      for(const s of n.links){
        if(!s.r.drive||s===to.s||s.r.oneway&&!s.r.retreat&&n===s.a)continue
        const next=s.a===n?s.b:s.a
        if(seen.has(next))continue
        seen.add(next);nodes.push(next)
      }
    }
    directions.set(to.dir,seen.size>=96?null:seen)
  }
  const ends=directions.get(to.dir)
  return !ends||ends.has(from.s.b)||(!from.s.r.oneway||from.s.r.retreat)&&ends.has(from.s.a)
}
export function serviceRoute(world,start,end,roadPath,pathPoints){
  const ways=driveways(world,end)
  if(!ways?.length)return roadPath(world,start,end)
  const last=remaining(world,start,ways)
  if(last)return pathPoints(last)
  let length=Infinity,best
  for(const leg of ways){
    const path=roadPath(world,start,end,leg)
    if(!path.length)continue
    let d=0
    for(let i=1;i<path.length;i++)d+=distance(path[i-1],path[i])
    if(d>=length)continue
    length=d
    best=path
  }
  return best||[]
}
