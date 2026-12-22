import {movePoint} from './branches.js'

// CLI tools run a synchronous World constructor. Read the same public
// artifact as the browser without bundling a second copy into game JS.
const filename='frontier42.json'
function local(filename){
  return typeof process!=='undefined'&&process.getBuiltinModule&&import.meta.dirname?
    JSON.parse(process.getBuiltinModule('node:fs').readFileSync(import.meta.dirname+'/../../public/data/'+filename,'utf8')):null
}
export const localFrontier=local(filename)
export const localNorth=local('north46.json')
export const localSouth=local('south48.json')

export async function fetchFrontier(base,suffix,request=fetch,file=filename){
  const res=await request(base+file+suffix)
  if(!res.ok)throw Error('Не удалось загрузить окрестности ('+res.status+')')
  const sheet=await res.json()
  if(!sheet?.source||!sheet.roads?.length||!sheet.buildings?.length||!sheet.bounds?.length)
    throw Error('Повреждены данные окрестностей')
  return sheet
}

// Append after the old slots in each category. In particular use the same
// vertex() after finishFootways so saved pre-extension IDs stay untouched.
export function frontierBounds(w,sheet){
  if(!sheet||w.sourceSha256!==sheet.source||!w.borderCore)return
  w.bounds=sheet.bounds.slice()
  w.areaKm2=sheet.areaKm2
  w.borderCore.rects=sheet.rects
  w.borderCore.outline=w.bounds
  for(const [kind,items] of Object.entries(sheet.railFurniture||{})){
    w.railFurniture??={}
    w.railFurniture[kind]=[...(w.railFurniture[kind]||[]),...items]
  }
  for(const a of sheet.areas)w.areas.push(structuredClone(a))
  for(const field of ['places','trees','crossings','lights','rails']){
    if(!sheet[field]?.length)continue
    w[field]??=[]
    for(const obj of sheet[field]){
      w[field].push(structuredClone(obj))
    }
  }
}

// Appending the signs after all earlier corrections keeps the platform
// numbers in journeys and interchange pins stable.
export function frontierStops(w,sheet){
  if(!sheet||w.sourceSha256!==sheet.source||!w.borderCore)return
  for(const stop of sheet.stops){
    if(w.stops.some(q=>q.x===stop.x&&q.z===stop.z))continue
    w.stops.push({...stop})
  }
  for(const bench of sheet.benches||[])w.benches.push({...bench})
}

// Re-evaluate only the ends that changed. An old freight exit now leading
// to a forest track is no longer an exit. The same applies to the split
// highway beyond the last mapped turnaround. Match the forward and reverse
// turn test in tools/geo/freight.mjs, leaving ordinary vehicle access alone.
function trimFreight(changed){
  for(const level of [2,1]){
    const pending=changed.slice()
    function onward(s,dir){
      const n=dir>0?s.b:s.a
      if(n.exit)return true
      const incoming=dir<0&&s.r.oneway
      for(const q of n.links){
        if(q===s||q.freight<level)continue
        const sign=n===q.a?1:-1
        if(q.r.oneway&&(incoming?sign>0:sign<0))continue
        if(dir*sign*(s.dx*q.dx+s.dz*q.dz)>-.48)return true
      }
      return false
    }
    while(pending.length){
      const s=pending.pop()
      if(s.freight<level||onward(s,1)&&onward(s,-1))continue
      s.freight=level-1
      for(const n of [s.a,s.b])for(const q of n.links)if(q.freight>=level)pending.push(q)
    }
  }
}

export function frontierRoads(w,vertex,sheet,section='frontier42'){
  if(!sheet||w.sourceSha256!==sheet.source||!w.borderCore)return
  const exits=w.sites.exits
  // A road can traverse an entire corner of the extended frame.
  // Both ends can be cuts even when their OSM way is the same.
  const cuts=[new Set(),new Set()]
  for(const [i,sign] of sheet.terminals)cuts[sign>0?1:0].add(i)
  const info=w.sites[section]={firstSegment:w.segments.length,firstRoad:w.roads.length,firstNode:w.nodes.length}
  const connected=new Set(),changed=[]
  for(const [i,raw] of sheet.roads.entries()){
    const r={...raw,p:raw.p.slice(),drive:raw.drive??(raw.width>=3&&!/^(footway|pedestrian|steps|cycleway|path|bridleway|construction)$/.test(raw.type))}
    const freight=!r.drive?0:r.type.startsWith('trunk')?3:r.type.startsWith('primary')?2:0
    w.roads.push(r)
    let a=vertex(r.p[0],r.p[1])
    if(a.id<info.firstNode)connected.add(a)
    for(let j=2;j<r.p.length;j+=2){
      const b=vertex(r.p[j],r.p[j+1])
      if(a===b)continue
      if(b.id<info.firstNode)connected.add(b)
      const len=Math.hypot(b.x-a.x,b.z-a.z)
      const s={id:w.segments.length,r,a,b,len,freight,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
      if(freight)changed.push(s)
      w.segments.push(s)
      a.links.push(s)
      b.links.push(s)
      w.layers.segments.insert(s,a.x,a.z,b.x,b.z,r.width*.5)
      if(r.bridge)w.layers.bridges.insert(s,a.x,a.z,b.x,b.z,r.width*.5+.5)
      const terminal=j===2&&cuts[0].has(i)?-1:j===r.p.length-2&&cuts[1].has(i)?1:0
      if(terminal){
        s.exit=terminal
        const n=terminal===-1?a:b
        n.exit=true
        exits.push({x:n.x,z:n.z,s,sign:terminal})
      }
      a=b
    }
  }
  // Old cut edges and the off-sheet forestry track are now ordinary
  // junctions. Keep every other exit in the old boundary unchanged.
  for(let i=exits.length-1;i>=0;i--){
    const {s,sign}=exits[i],n=sign===1?s.b:s.a
    if(s.id>=info.firstSegment||!connected.has(n))continue
    if(s.freight)changed.push(s)
    delete n.exit
    delete s.exit
    exits.splice(i,1)
  }
  trimFreight(changed)
}

export function frontierBuildings(w,box,sheet,section='frontier42'){
  if(!sheet||w.sourceSha256!==sheet.source||!w.sites[section])return
  const {buildings,doors,pois}=w
  const firstBuilding=buildings.length,firstPoi=pois.length
  Object.assign(w.sites[section],{firstBuilding,firstPoi,firstDoor:doors.length})
  for(const raw of sheet.pois){
    const t={...raw}
    if(Number.isInteger(t.building))t.building+=firstBuilding
    pois.push(t)
    w.layers.pois.insert(t,t.x,t.z)
  }
  for(const obj of structuredClone(sheet.buildings)){
    Object.assign(obj,box(obj.p))
    obj.id=buildings.length
    buildings.push(obj)
    w.layers.buildings.insert(obj,obj.left,obj.top,obj.right,obj.bottom,5)
    for(const span of obj.spans||[]){
      Object.assign(span,box(span.p))
      w.layers.ceilings.insert(span,span.left,span.top,span.right,span.bottom,5)
    }
    // Doors are registered after the street-level tenants so that each
    // mapped organization has one entrance and keeps its assigned slot.
    obj.doors=[]
    obj.porches??=[]
  }
}

// The station node lies on the through track. Visitors enter at the small
// station building by the platform. Similarly the camp label is a centroid,
// so put its visitor marker inside the reception wing.
export function frontierStationDoors(w,sheet,section='frontier42'){
  if(!w.sites[section]||!sheet)return
  const {firstBuilding,firstPoi}=w.sites[section]
  // Two other old sites are fitted separately by frontierVenues.
  const ids=section==='frontier42'?[225,607]:sheet.buildings.keys()
  for(const id of ids){
    if(!sheet.buildings[id].doors?.length)continue
    const b=w.buildings[firstBuilding+id]
    for(const raw of sheet.buildings[id].doors){
      const tenants=raw.tenants.map(i=>w.pois[firstPoi+i])
      const d={...raw,b,tenants,id:w.doors.length}
      for(const t of tenants)movePoint(w.layers.pois,t,{x:d.x-1.6*d.nx,z:d.z-1.6*d.nz})
      w.doors.push(d)
      b.doors.push(d)
      w.layers.doors.insert(d,d.x,d.z)
      w.coverage.entrances++
      w.coverage.named+=tenants.length
    }
  }
}
