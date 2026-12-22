import {runsAt,scheduledTrip} from './timetable.js'
import sites from './boarding-sites.json' with {type:'json'}
import {publicLines} from './transit.js'
import {linesAt} from './departures.js'
import {walkSection,distantFences} from '../geo/ride-path.js'
import {gap} from './math.js'

// One platform may have several names and two visits by the same line.
// "2А" designates two separate loops. The stop object on the line, not
// the number, determines when to board, change or alight.
const cache=new WeakMap()
const place=([x,z])=>({x,z})
const straight=(a,b)=>({kind:'walk',path:[a,b],distance:gap(a,b)})
export const fare=40

function connect(a,b,walk){
  for(const from of a.visits)for(const to of b.visits)
    if(from.line!==to.line)from.changes.push({to,walk})
}

export function connections(life){
  const w=life.world,lines=life.serviceLines??publicLines
  const known=cache.get(w)
  if(known&&known.lines===lines)return known
  const entries=[],byLine=new Map(),byKey=new Map(),places=[],unserved=[],byPlatform=new Map()
  const schedule=lines===publicLines
  for(const platform of w.stops||[]){
    const calls=linesAt(lines,platform),board=[]
    byPlatform.set(platform,board)
    if(!calls.length)unserved.push({platform,wait:platform,stop:platform,unserved:true})
    for(const entry of calls){
      if(byKey.has(entry.key)){
        board.push(byKey.get(entry.key))
        continue
      }
      const info=schedule&&sites.sites[entry.key]
      const pinned=info&&info[0]===entry.stop.x&&info[1]===entry.stop.z
      const id=pinned?info[2]:sites.places.length+entries.length
      const wait=pinned?place(sites.places[id]):{x:platform.x,z:platform.z}
      const record={...entry,platform,wait,id,changes:[]}
      board.push(record)
      entries.push(record)
      byKey.set(record.key,record)
      if(!byLine.has(record.line))byLine.set(record.line,[])
      byLine.get(record.line)[record.i]=record
      const spot=places[id]??={wait,visits:[]}
      spot.visits.push(record)
    }
  }
  for(const p of places)if(p)connect(p,p,straight(p.wait,p.wait))
  if(schedule){
    for(const [i,j,distance,marked,...coords]of sites.changes){
      const a=places[i],b=places[j]
      if(!a||!b)continue
      const path=[a.wait]
      for(let k=0;k<coords.length;k+=2)path.push({x:coords[k],z:coords[k+1]})
      path.push(b.wait)
      const change={kind:'walk',path,distance,marked:!!marked}
      connect(a,b,change)
      connect(b,a,{...change,path:path.slice().reverse()})
    }
  }else{
    // Alternate route sets used by isolated scenarios do not share
    // the city's precomputed walking paths.
    for(const a of entries)for(const b of entries){
      if(a.line===b.line||gap(a.wait,b.wait)>158)continue
      const walk=walkSection(w,a.wait,b.wait)
      if(walk&&walk.distance<=203)a.changes.push({to:b,walk})
    }
  }
  const graph={lines,entries,places:places.filter(Boolean),byKey,byLine,byPlatform,unserved}
  cache.set(w,graph)
  return graph
}

const forward=(a,b)=>(b.stop.at-a.stop.at+a.line.length)%a.line.length
const count=(a,b)=>(b.i-a.i+a.line.stops.length)%a.line.stops.length
const travel=(a,b)=>forward(a,b)/9.45+count(a,b)*7.6

function ride(from,to){
  const {line}=from,n=count(from,to)
  const distance=forward(from,to)
  const stops=Array.from({length:n+1},(_,i)=>line.stops[(from.i+i)%line.stops.length])
  const path=[from.wait]
  // Keep the actual course around the ring, including its wraparound.
  const at=from.stop.at
  for(let turn=0;turn<2;turn++){
    if(turn&&at+distance<=line.length)break
    for(const s of line.sections){
      const p=s.start+line.length*turn
      if(p>at&&p<at+distance)path.push({x:s.x,z:s.z,along:p-at})
    }
  }
  path.push(to.wait)
  return {kind:'ride',from,to,line,stops,path,distance,seconds:travel(from,to)}
}

function shortlist(graph,start,end,platform,life){
  const direct=gap(start,end)
  const entries=graph.entries
  const starts=[],destinations=new Map()
  const cap=Math.min(1450,Math.max(207,direct*.83))
  const radius=Math.min(855,cap)
  for(const entry of entries){
    const first=gap(entry.wait,start),last=gap(entry.wait,end)
    if(first<=radius&&(!platform||entry.platform===platform)&&runsAt(life,entry.line,entry.stop,first<1.64?0:first/1.94*.47))starts.push({entry,first})
    if(last>radius)continue
    if(!destinations.has(entry.line))destinations.set(entry.line,[])
    destinations.get(entry.line).push({entry,last})
  }
  if(!starts.length||!destinations.size)return []
  const candidates=[]
  function add(from,first,board,transfer=null){
    const ends=destinations.get(board.line)
    if(!ends)return
    if(transfer&&!runsAt(life,board.line,board.stop,((first+transfer.path.distance)/1.94+travel(from,transfer.off)+24)*.47))return
    for(const {entry:to,last}of ends){
      if(to===board)continue
      if(transfer){
        const offDistance=gap(transfer.off.wait,end)
        if(last>offDistance+8||offDistance<45)continue
      }
      const change=transfer?.path.distance||0
      const walking=first+last+change
      if(walking>cap)continue
      const ride=forward(board,to)+(transfer?forward(from,transfer.off):0)
      if(ride>direct*3.4+620||ride<98)continue
      const duration=travel(board,to)+(transfer?travel(from,transfer.off):0)
      const score=duration+walking/1.94+(transfer?51:0)
      candidates.push({from,to,first,last,transfer,duration,score})
    }
  }
  for(const {entry:from,first} of starts){
    add(from,first,from)
    const line=graph.byLine.get(from.line)
    for(const off of line){
      if(!off||off===from||!off.changes.length||forward(from,off)>direct*3.2+360)continue
      for(const {to:board,walk:path} of off.changes){
        if(first+path.distance>cap||gap(start,board.wait)<first+28)continue
        add(from,first,board,{off,board,path})
      }
    }
  }
  return candidates.sort((a,b)=>a.score-b.score)
}

function serviceKey(c){
  const first=c.from.key.split('/')[0]
  return first+'/'+(c.transfer?.board.key.split('/')[0]||'')
}

export function assemble(start,end,proposal,before,after){
  const {from,to,transfer}=proposal
  const legs=[before]
  if(transfer)legs.push(ride(from,transfer.off),transfer.path,ride(transfer.board,to))
  else legs.push(ride(from,to))
  legs.push(after)
  const walking=before.distance+after.distance+(transfer?.path.distance||0)
  const rides=legs.filter(l=>l.kind==='ride')
  const stops=rides.reduce((n,r)=>n+r.stops.length-1,0)
  const metres=rides.reduce((n,r)=>n+r.distance,0)
  const time=rides.reduce((n,r)=>n+r.seconds,0)+walking/1.94+rides.length*24
  return {start:{x:start.x,z:start.z},end:{x:end.x,z:end.z,label:end.label},legs,walking,
    fare:fare*rides.length,stops,metres,time,score:time+(transfer?27:0),transfer:!!transfer}
}

// Evaluate exact foot routes only for plausible finalists. Reuse an
// approach when several candidates start or finish on the same kerb.
export function journeys(life,start,end,platform=null){
  const search=searchTrips(life,start,end,platform)
  let result
  do result=search.next()
  while(!result.done)
  return result.value
}

// A map can spread a difficult search over several frames and cancel it
// without spawning a worker with a second copy of the entire world.
export function* searchTrips(life,start,end,platform=null){
  if(!start||!end||!(gap(start,end)>155)||life.world.blocked(end.x,end.z,.36))return []
  const graph=connections(life)
  const choices=shortlist(graph,start,end,platform,life)
  const before=new Map(),after=new Map(),plans=new Map()
  const w=life.world,fixture=life.hooks?.fixture
  // Several lines can approach the same block from slightly different
  // places. Each plan uses a transient clearance cache in world space.
  const cache=new Map()
  const far=distantFences(w,life.player||start)
  const clear=Object.create(w)
  clear.blocked=(x,z,r)=>{
    if(r!==.364)return w.blocked(x,z,r)
    const key=Math.round(x*1024)*67108864+Math.round(z*1024)
    if(cache.has(key))return cache.get(key)
    const hit=w.blocked(x,z,r)||!!fixture?.(x,z,.31)||far(x,z)
    cache.set(key,hit)
    return hit
  }
  const maxWalk=Math.min(1550,Math.max(234,gap(start,end)*.94))
  let attempts=0
  for(const c of choices){
    const key=serviceKey(c)
    if(cache.size>(plans.size?10240:22500))break
    if(plans.has(key)&&c.score+24>plans.get(key).score-.5)continue
    if(plans.size>=3&&c.score+24>Math.max(...Array.from(plans.values(),q=>q.score)))break
    if(++attempts>26||before.size+after.size>11)break
    const a=c.from.id,b=c.to.id
    if(!before.has(a)){
      yield
      before.set(a,walkSection(clear,start,c.from.wait))
    }
    const first=before.get(a)
    if(!first||first.distance>950)continue
    if(!after.has(b)){
      yield
      const final=walkSection(clear,end,c.to.wait)
      if(final)final.path.reverse()
      after.set(b,final)
    }
    const last=after.get(b)
    if(!last||last.distance>950||first.distance+last.distance+(c.transfer?.path.distance||0)>maxWalk)continue
    const route=assemble(start,end,c,first,last)
    if(!scheduledTrip(life,route.legs))continue
    if(!plans.has(key)||plans.get(key).score>route.score)plans.set(key,route)
  }
  return Array.from(plans.values()).sort((a,b)=>a.score-b.score).slice(0,3)
}
