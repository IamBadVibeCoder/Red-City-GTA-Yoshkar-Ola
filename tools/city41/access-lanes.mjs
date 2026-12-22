// Find the least displacement that lets a real NPC pass the recorded
// obstruction. Track each direction separately. Bends at the ends of the
// segment and a following car can require a little more room than a van
// on the nominal centre of the lane.
import {w,fixtures,stream,round,counts,store,along,laneAt,planTurn} from './access-core.mjs'
import cases from './access-cases.json' with {type:'json'}
import arches from '../city44/arch-bends.json' with {type:'json'}
import fit from '../../src/geo/access41-lanes.json' with {type:'json'}
import {writeFileSync} from 'node:fs'
import {replay} from './access-sim.mjs'
const {canFit}=await import('../../src/life/road-space.js')
const {roadPose}=await import('../../src/vehicles/deck.js')
const {runningLanes}=await import('../../src/life/lanes.js')
const {makeCar,trafficOffset}=await import('../../src/life/traffic.js')
const life={world:w,cars:[],people:[],time:1,random:()=>.49,hooks:{fixture:(...p)=>fixtures.at(...p)}}
const ids=new Set(),baseline=new Map(),table=fit.offsets={},turns=fit.turns={}
fit.source=w.sourceSha256
function pair(row){
  const [id,dir,to]=row
  if(!to)return [id*dir]
  const s=w.segments[id],q=w.segments[to],node=dir>0?s.b:s.a
  return [id*dir,to*(q.a===node?1:-1)]
}
for(const row of cases)for(const id of pair(row))ids.add(id)
const details=[]
function clearLane(s,dir,v){
  const yaw=Math.atan2(dir*s.dx,-dir*s.dz)
  const n=Math.max(1,Math.ceil(s.len/.21))
  const car={variant:2}
  const min=Math.min(s.len/2,1.53)
  for(let i=0;i<=n;i++){
    const t=s.len*i/n
    const p=along(s,t,dir*v)
    stream(p)
    if(w.blocked(p.x,p.z,1.06,0,true))return false
    const f=fixtures.at(p.x,p.z,.98)
    if(f&&f.kind!=='barrier')return false
    if(t>=min&&t<=s.len-min){
      Object.assign(car,p,{yaw})
      roadPose(w,car)
      if(!canFit(w,car,p,yaw))return false
    }
  }
  return true
}
function clearTurn(row){
  const [id,dir,to]=row
  if(!to)return true
  const s=w.segments[id],next=w.segments[to],sign=Math.sign(pair(row)[1])
  const dot=dir*sign*(s.dx*next.dx+s.dz*next.dz)
  const from=Math.min(s.len*.89,20)
  const c=makeCar(life,s,dir>0?s.len-from:from,dir,2)
  if(row[6]==='heavy'){c.route.freight=1;c.model='bread'}
  planTurn(life,c.route,c,{s:next,dir:sign,dot})
  const points=c.route.points
  for(const [i,p] of points.entries()){
    stream(p)
    const a=points[i-1]||{x:p.x-dir*s.dx,z:p.z-dir*s.dz},b=points[i+1]||{x:p.x+sign*next.dx,z:p.z+sign*next.dz}
    const yaw=p.yaw??Math.atan2(b.x-a.x,a.z-b.z)
    const prop=fixtures.at(p.x,p.z,c.model==='bread'?1.07:.96)
    if(prop&&prop.kind!=='barrier')return false
    Object.assign(c,p,{yaw})
    roadPose(w,c)
    if(!canFit(w,c,c,yaw))return false
  }
  return true
}
function set(key,v){
  if(v===baseline.get(key))delete table[key]
  else table[key]=v
}
function corner(id,to,v){
  if(!v&&turns[id]){delete turns[id][to];if(!Object.keys(turns[id]).length)delete turns[id]}
  if(v)(turns[id]??={})[to]=v
}
for(const key of ids){
  const s=w.segments[Math.abs(key)],dir=Math.sign(key)
  const v=laneAt(life,s,dir)*dir
  baseline.set(key,v)
  if(runningLanes(s))continue
  let offset=v
  if(v>0){
    while(offset>0&&!clearLane(s,dir,offset))offset=Math.max(0,round(offset-.16))
    if(offset<v)table[key]=offset
  }
  details.push([key,v,offset])
}
function report(name){
  const results=cases.map(row=>replay(row))
  const failed=results.filter(p=>!p.ok)
  const summary={stage:name,runs:results.length,failed:failed.length,initial:results.filter(p=>!p.initialFit).length,stall:results.filter(p=>p.stall>4).length,
    kinds:counts(failed,r=>r.source),changed:Object.keys(table).length,turns:Object.keys(turns).length}
  console.log(summary)
  store('lane-'+name,{summary,results,details,table,turns})
  return failed
}
function check(row){
  for(const [kind,convoy] of [[row[6],false],['van',false],[row[6],true]]){
    const p=replay(row,kind,convoy)
    if(!p.ok||!p.initialFit)return false
  }
  return true
}
function values(key,old){
  if(!key||runningLanes(w.segments[Math.abs(key)]))return [old]
  const values=[old]
  for(let x=old-.21;x>.09;x-=.21)values.push(round(x))
  if(old>0)values.push(0)
  return values
}
function options(row,old){
  const [a,b]=pair(row)
  const result=[]
  for(const x of values(a,old[0]))for(const z of values(b,old[1])){
    result.push({x,z,cost:old[0]-x+(b?old[1]-z:0)+(x!==old[0]?.16:0)+(z!==old[1]?.16:0)})
  }
  return result.sort((a,b)=>a.cost-b.cost)
}
const failures=[]
function choose(row){
  const [id,dir,to]=row,[a,b]=pair(row)
  const old=pair(row).map(key=>table[key]??baseline.get(key))
  const apply=(x,z,r=0)=>{set(a,x);if(b){set(b,z);corner(id,to,r)}}
  const list=options(row,old)
  const narrow=to&&[id,to].every(n=>w.segments[n].r.type==='service')
  const turnsList=narrow?[...list]:[]
  if(narrow){
    const [u,v]=old
    // On a very short intervening link, explore the safe space between
    // the two ordinary lanes. Long straight roads stay on their own side.
    if(w.segments[to].len<4&&!v)for(const z of [.26,.44,.61,.79])turnsList.push({x:u,z})
    if(w.segments[id].len<30&&!u)for(const x of [-.22,-.42,-.54,-.68])turnsList.push({x,z:v})
  }
  for(const strict of [true,false]){
    // Rare short turn pockets need the nose and tail on an arc between
    // both lanes, leaving the correct side at a very narrow garage exit.
    for(const {x,z,cost} of list){
      apply(x,z)
      if((!strict||clearTurn(row))&&check(row))return
    }
    if(narrow){
      for(const {x,z} of turnsList)for(const r of [0,3.3,2.86,2.42,2.2,5.2]){
        apply(x,z,r)
        if((!strict||clearTurn(row))&&check(row))return
      }
    }
  }
  apply(...old)
  failures.push(row)
}
report('static')
for(const row of cases)choose(row)
// A manoeuvre can span two short links already considered independently.
// Check it against the final approach to both sites before emitting data.
failures.length=0
for(const row of cases)if(!check(row))choose(row)
failures.length=0
// The city-wide arch replay includes otherwise unobstructed approaches
// with tight compound turns on the far side of the opening.
Object.assign(table,arches.offsets)
for(const [id,peers] of Object.entries(arches.turns))turns[id]={...turns[id],...peers}
// Ryabinina 8. Both straight lanes pass the static sweep, but a wide
// turn clips the garage corner at b5818 before the next junction.
corner(83734,83716,2.7)
// The final 4.9 m approach to the parking spur at Zavodskoy 2
// requires completing the bend before capping the approach speed.
corner(83104,83105,2.8)
// Suvorova 13V. Include the lead-in as well as the turn under the
// building; the tail of a three-car queue starts before the first bend.
const gym=[[81347,81348,1],[81348,81347,-1],[81242,81241,-1]]
for(const [id,to] of gym)corner(id,to,3.3)
for(const [id,to,dir=1] of [[83734,83716],[83716,83717],[83104,83105],...gym]){
  const {x,z}=dir===1?w.segments[id].b:w.segments[id].a
  for(const kind of ['sedan','van'])for(const convoy of [false,true]){
    const row=[id,dir,to,x,z,'junction',kind]
    const p=replay(row,kind,convoy)
    if(!p.initialFit||!p.ok||p.stall>4)failures.push(row)
  }
}
for(const row of cases)if(!check(row))failures.push(row)
for(const row of arches.cases)for(const kind of ['sedan','van']){
  if(!replay(row,kind,false,true).ok)failures.push(row)
}
report('dynamic')
console.log('unresolved',failures.map(r=>[r[0],r[2]]))
if(process.argv.includes('--write')&&!failures.length){
  const file=new URL('../../src/geo/access41-lanes.json',import.meta.url)
  writeFileSync(file,JSON.stringify(fit)+'\n')
}
