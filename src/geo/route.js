import {serviceRoute,reachableEntry} from './service-route.js'
import {stage,stageAt,stageLocal,byLanding} from './landing-stage.js'
// A sequential pass over segments avoids a wide, randomly accessed queue
// of vertex objects. Reuse A*'s scratch arrays before the first search.
// 0 is untouched, negative values store size, positive values parent id + 1.
function root(parent,id) {
  if(!parent[id])parent[id]=-1
  let top=id
  while(parent[top]>0)top=parent[top]-1
  while(id!==top){
    const next=parent[id]-1
    parent[id]=top+1
    id=next
  }
  return top
}

export function* networkSteps(count,segments) {
  const parent=new Int32Array(count),stamps=new Uint32Array(count),component=new Uint32Array(count)
  for(let i=0;i<segments.length;i++){
    if(i&&!(i%8192))yield 50
    const s=segments[i]
    if(!s.r.drive)continue
    let a=root(parent,s.a.id),b=root(parent,s.b.id)
    if(a===b)continue
    if(parent[a]>parent[b]){
      const swap=a
      a=b
      b=swap
    }
    parent[a]+=parent[b]
    parent[b]=a+1
  }
  yield 51
  // Number components by the first vertex, just as a traversal would.
  // Keep the first of equal-sized networks as the main GPS network.
  let current=0,largest=0,main=0
  for(let i=0;i<count;i++){
    if(i&&!(i%8192))yield 52
    if(!parent[i])continue
    const a=root(parent,i)
    if(!stamps[a]){
      stamps[a]=++current
      if(-parent[a]>largest){
        largest=-parent[a]
        main=current
      }
    }
    component[i]=stamps[a]
  }
  parent.fill(0)
  stamps.fill(0)
  return {component,main,parent,costs:new Float64Array(count),stamps,visit:0}
}

// Min-heap entries may be superseded by shorter paths during search.
function push(q, item) {
  let index = q.length
  q.push(item)
  while (index) {
    const parent = Math.floor((index - 1) / 2)
    if (q[parent].estimate <= item.estimate) break
    q[index] = q[parent]
    index = parent
  }
  q[index] = item
}
function pop(q) {
  const first = q[0], last = q.pop()
  if (q.length) {
    let i = 0
    for (;;) {
      let child = i * 2 + 1
      if (child >= q.length) break
      if (child + 1 < q.length && q[child + 1].estimate < q[child].estimate) child++
      if (q[child].estimate >= last.estimate) break
      q[i] = q[child]
      i = child
    }
    q[i] = last
  }
  return first
}

function factor(r) {
  if (r.type === 'track') return 1.8
  if (r.type === 'service') return 1.4
  if (r.type === 'residential') return 1.1
  return 1
}

// Keep the coordinates plain, as required by map rendering and save data.
// Guidance can still distinguish a drivable intersection from a walking
// approach to a doorstep or an inserted bend at a median.
const junctions=new WeakMap(),carriageway=new WeakSet()
export const roadPoint=point=>carriageway.has(point)
export const junctionAt=point=>junctions.get(point)
function pathPoints(points) {
  const result = []
  for (const p of points) {
    const {x,z}=p
    let last = result[result.length - 1]
    if (!last || Math.abs(last.x - x) + Math.abs(last.z - z) > 0.001) {
      last={x,z}
      result.push(last)
    }
    if(p.links?.length)junctions.set(last,p)
    if(p.links?.length||p.s?.r?.drive)carriageway.add(last)
  }
  return result
}

// Two one-way branches can meet in a single OSM node at the end of a
// median. Following that node literally means trying to turn through up
// to 180 degrees in zero metres. Use the wide, undivided continuation
// to show a physical turning arc on named urban streets.
function medianTurns(world,track,from,to) {
  const arrive=to.s.r.oneway&&to.t>3&&track.at(-1)===to.s.a
  const depart=from.s.r.oneway&&from.s.len-from.t>3&&track[0]===from.s.b
  if(arrive)track.push(to.s.b)
  if(depart)track.unshift(from.s.a)
  for(let i=1;i<track.length-1;i++){
    const p=track[i],prev=track[i-1],next=track[i+1]
    if(p.links.length<3)continue
    const ax=p.x-prev.x,az=p.z-prev.z,bx=next.x-p.x,bz=next.z-p.z
    const dot=ax*bx+az*bz
    if(dot>=0||dot*dot<.84*(ax*ax+az*az)*(bx*bx+bz*bz))continue
    const roads=p.links.filter(s=>s.r.drive)
    if(roads.length!==3)continue
    const a=roads.find(s=>s.a===prev&&s.r.oneway)
    const b=roads.find(s=>s.b===next&&s.r.oneway)
    const r=roads.find(s=>!s.r.oneway)
    if(!a||!b||!r||!r.r.name||r.r.name!==a.r.name||r.r.name!==b.r.name||
      !['primary','secondary','tertiary'].includes(r.r.type)||r.r.width<10.8||
      r.len<12||a.len<10||b.len<10||r.r.bridge)continue
    const dx=p===r.a?r.dx:-r.dx,dz=p===r.a?r.dz:-r.dz
    if(r.len<19){
      const tail=p===r.a?r.b:r.a
      if(!tail.links.some(n=>n!==r&&n.r.name===r.r.name&&n.r.drive&&!n.r.oneway&&
          n.r.width>=r.r.width-.3&&n.len+r.len>=19&&(dx*n.dx+dz*n.dz)*(n.a===tail?1:-1)>.992))continue
    }
    if(dx*a.dx+dz*a.dz<.92||dx*b.dx+dz*b.dz>-.92)continue
    const offset=(s,t)=>({x:p.x+t*s.dx-.52*s.dz,z:p.z+t*s.dz+.52*s.dx})
    const arc=[offset(a,-Math.min(10,.82*(depart&&i===1?a.len-from.t:a.len)))]
    const radius=Math.min(4.44,r.r.width*.37)
    for(let j=0;j<=4;j++){
      const t=11.4+radius*Math.sin(j*Math.PI/4),u=radius*Math.cos(j*Math.PI/4)
      arc.push({x:p.x+t*dx-u*dz,z:p.z+t*dz+u*dx})
    }
    arc.push(offset(b,Math.min(10,.82*(arrive&&i===track.length-2?to.t:b.len))))
    if(arc.some(q=>world.blocked(q.x,q.z,1.15,0,true)))continue
    track.splice(i,1,...arc)
    i+=arc.length-1
  }
  if(depart)track.shift()
  if(arrive)track.pop()
  return track
}

export function visible(world,a,b,spacing=.82) {
  const count = Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/spacing)
  for (let i=1;i<count;i++) {
    const t=i/count
    if (world.blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,.38)) return false
  }
  return true
}

// A two-metre grid can miss an entire narrow covered walkway. Probe
// straight shoulders on each side of the mapped path through the wall.
// Start and finish may approach the portal from either direction.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function shoulder(w,p,entry,x,z){
  for(const d of [1.32,2.4,4.7,7.3,10.6,13.3,17.4]){
    const q={x:entry.x+x*d,z:entry.z+z*d}
    if(w.blocked(q.x,q.z,.38)||!visible(w,entry,q,.42))break
    if(visible(w,p,q,.46))return q
  }
  return null
}
export function portalWalk(w,p,goal){
  if(!w.layers?.segments||distance(p,goal)>185)return null
  let best=Infinity,leg=null
  for(const s of w.near(p.x,p.z,141,'segments')){
    if(!s.r.passage||s.r.drive||distance(p,s.a)>141||distance(goal,s.b)>160)continue
    for(const dir of [1,-1]){
      const a=dir>0?s.a:s.b,b=dir>0?s.b:s.a
      if(distance(p,a)+s.len+distance(b,goal)>best)continue
      if((goal.x-p.x)*s.dx*dir+(goal.z-p.z)*s.dz*dir<0)continue
      if(!visible(w,a,b,.42))continue
      const x=s.dx*dir,z=s.dz*dir
      const u=shoulder(w,p,a,-x,-z)
      if(!u)continue
      const v=shoulder(w,goal,b,x,z)
      if(!v)continue
      const cost=distance(p,u)+distance(u,v)+distance(v,goal)
      if(cost<best){best=cost;leg=[p,u,v,goal]}
    }
  }
  return leg
}

// On foot the closest driveway can be behind a building. Try other visible
// roads first, then a short pedestrian detour around the end of the block.
export function footpath(world,p,goal,limit=1200) {
  const q = []
  const seen = new Set()
  push(q,{i:0,j:0,x:p.x,z:p.z,cost:0,estimate:0})
  while (q.length && seen.size<limit) {
    const n=pop(q)
    const key=n.i*65536+n.j
    if (seen.has(key)) continue
    seen.add(key)
    const d=Math.hypot(goal.x-n.x,goal.z-n.z)
    if (d<6 && visible(world,n,goal)) {
      const points=[]
      for(let node=n;node;node=node.parent) points.push(node)
      points.reverse()
      points.push(goal)
      const result=[p]
      for(let i=0;i<points.length-1;) {
        let j=points.length-1
        while(j>i+1&&!visible(world,points[i],points[j])) j--
        result.push(points[j])
        i=j
      }
      return result
    }
    for (let di=-1;di<=1;di++) for(let dj=-1;dj<=1;dj++) {
      const i=n.i+di,j=n.j+dj
      if (seen.has(i*65536+j)) continue
      const x=p.x+i*2,z=p.z+j*2
      if (world.blocked(x,z,.55)||world.blocked((n.x+x)/2,(n.z+z)/2,.4)) continue
      const cost=n.cost+(di*dj?Math.SQRT2*2:2)
      const estimate=cost+Math.hypot(goal.x-x,goal.z-z)
      push(q,{i,j,x,z,cost,estimate,parent:n})
    }
  }
  return [p,goal]
}

function approach(world,p,roads) {
  const cache=world.network.approaches??=new Map()
  const key=p.x+'/'+p.z
  if (cache.has(key)) return cache.get(key)
  if(world.sites?.pier&&byLanding(p.x,p.z)){
    const {u,d}=stageLocal(p.x,p.z)
    if(d<=-7.56&&d>=-9.69&&u>=-21.4&&u<=22.1){
      // Stay on the floating jetty until the closer of the two gangways.
      const k=stage.spans[u<.12?0:1]
      const path=approach(world,stageAt(k,stage.high+.77),roads)
      if(path.length)return [p,stageAt(k,-8.577),stageAt(k,stage.foot),...path]
    }
  }
  const s=world.nearest(p.x,p.z,65,roads)||world.nearest(p.x,p.z,480,roads)||world.nearest(p.x,p.z,1400,roads)
  if (!s) return []
  let leg=[p,s]
  if (s.d>1 && s.d<130 && !world.blocked(p.x,p.z,.38) && !visible(world,p,s)) {
    const alternate=world.nearest(p.x,p.z,Math.min(135,s.d+65),edge=>{
      if(!roads(edge)||edge===s.s) return false
      const t=Math.max(0,Math.min(edge.len,(p.x-edge.a.x)*edge.dx+(p.z-edge.a.z)*edge.dz))
      return visible(world,p,{x:edge.a.x+t*edge.dx,z:edge.a.z+t*edge.dz})
    })
    leg=alternate?[p,alternate]:portalWalk(world,p,s)??footpath(world,p,s)
  }
  // Store coordinates, not references to a moving player or vehicle.
  const snapshot=leg.map((q,i)=>i===leg.length-1?q:{x:q.x,z:q.z})
  if (cache.size>=100) cache.delete(cache.keys().next().value)
  cache.set(key,snapshot)
  return snapshot
}

export function route(world, start, end) {
  if (!start || !end) return []
  if(end.service)return serviceRoute(world,start,end,roadPath,pathPoints)
  return roadPath(world,start,end)
}
function roadPath(world,start,end,service){
  const { parent, costs, stamps, component, main } = world.network
  const visit = ++world.network.visit
  const roads = s => s.r.drive && component[s.a.id] === main
  if(end.vehicle&&distance(start,end)<148){
    if(visible(world,start,end,.46))return pathPoints([start,end])
    const shortcut=portalWalk(world,start,end)
    if(shortcut)return pathPoints(shortcut)
  }
  const departure=approach(world,start,roads)
  const arrival=service||approach(world,end,roads).slice().reverse()
  const from=departure.at(-1), to=arrival[0]
  if (!from || !to) return []
  if (!service&&(from.d>2 || to.d>2 || Math.hypot(start.x-end.x,start.z-end.z)<6) &&
      Math.hypot(start.x-end.x,start.z-end.z)<95 && visible(world,start,end))
    return pathPoints([start,end])
  if (from.s === to.s && (service?(to.t-from.t)*to.dir>=0:!from.s.r.oneway || from.s.r.retreat || from.t <= to.t)) return pathPoints([...departure,...arrival])
  if(service&&!reachableEntry(from,to))return []
  const q = []
  let solution = Infinity, last = -1
  const offer = (n, prev, cost) => {
    const id = n.id
    if (stamps[id] === visit && costs[id] <= cost) return
    const estimate = cost + Math.sqrt((to.x - n.x) ** 2 + (to.z - n.z) ** 2)
    if (estimate >= solution) return
    costs[id] = cost
    parent[id] = prev
    stamps[id] = visit
    push(q, { id, cost, estimate })
  }
  const penalty = factor(from.s.r)
  if (!from.s.r.oneway || from.s.r.retreat || from.t < 0.01) offer(from.s.a, -1, from.t * penalty)
  offer(from.s.b, -1, (from.s.len - from.t) * penalty)
  while (q.length && q[0].estimate < solution) {
    const current = pop(q)
    if (current.cost > costs[current.id]) continue
    const n = world.nodes[current.id]
    const destination = service?n===(to.dir>0?to.s.a:to.s.b):
      n === to.s.a || (n === to.s.b && (!to.s.r.oneway || to.s.r.retreat || to.s.len - to.t < 0.01))
    if (destination) {
      const cost = current.cost + (n === to.s.a ? to.t : to.s.len - to.t) * factor(to.s.r)
      if (cost < solution) {
        solution = cost
        last = n.id
      }
    }
    for (const s of n.links) {
      if (!s.r.drive || (s.r.oneway && !s.r.retreat && n === s.b) || (service&&s===to.s)) continue
      const next = n === s.a ? s.b : s.a
      if (next.id !== parent[current.id]) offer(next, n.id, current.cost + s.len * factor(s.r))
    }
  }
  if (last < 0) return []
  const track = []
  for (let i = last; i >= 0; i = parent[i]) track.push(world.nodes[i])
  return pathPoints([...departure, ...medianTurns(world,track.reverse(),from,to), ...arrival])
}
