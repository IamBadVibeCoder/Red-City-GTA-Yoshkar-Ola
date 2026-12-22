import {stepApproach} from './access-step.mjs'
import {valid,line,pointsClear,route} from './access-router.mjs'
// Recompute only those footways that would otherwise run into an obstacle.
// Build paths before streaming, then verify every edge with the active props.
// No runtime pathfinding or changes to the surveyed objects are needed.
import {w,fixtures,open,stream,tiled,site,round,cause,dist,counts,store,headroom,along} from './access-core.mjs'
import detours from '../../src/geo/walk-detours.json' with {type:'json'}
import {writeFileSync} from 'node:fs'
const {lay}=await import('../../src/geo/walk.js')

const limit=process.argv.find(s=>s.startsWith('--door='))?.slice(7)
const doors=w.doors.filter(d=>!limit||limit.split(',').includes(String(d.id))).sort(tiled)
function basePath(d){
  const q=detours[d.id]
  if(q&&q.x===d.x&&q.z===d.z)return {path:q.p.map(([x,z])=>({x,z})),road:w.segments[q.segment],depth:q.depth}
  const normal=lay(w,d)
  if(normal)return normal
  // Remote pavilions can be over 57 m from the nearest street. Search
  // the wider neighbourhood here and bake it once, never at render time.
  const extended=lay(w,d,true)
  return extended&&{...extended,force:true}
}
const paths=doors.map(d=>({d,q:basePath(d)}))
const changed={},failed=[],sources=[]
const calcLength=p=>p.reduce((t,v,i)=>t+(i?dist(v,p[i-1]):0),0)
function onRoad(p,s){
  const u=Math.max(0,Math.min(s.len,(p.x-s.a.x)*s.dx+(p.z-s.a.z)*s.dz))
  return {...along(s,u),u}
}
function targets(original,s,r){
  const centre=onRoad(original,s)
  const list=[]
  // Follow the same pavement to the next opening. Do not pave across a fence
  // or slide endpoints off the segment and onto another road.
  const tried=new Set()
  for(let i=0;i<48;i++){
    const step=i===0?0:Math.ceil(i*.5)*.62*(i%2===1?1:-1)
    const t=Math.max(0,Math.min(s.len,centre.u+step))
    if(tried.has(t))continue
    tried.add(t)
    const c=along(s,t)
    let p=site({x:original.x+c.x-centre.x,z:original.z+c.z-centre.z})
    const dest=onRoad(p,s)
    // At a building corner the normal edge of a short service road can
    // touch the wall. Let the path end just inside the paved apron.
    if(s.r.type==='service'&&!valid(p,r)){
      const a=p,depth=dist(a,dest)
      for(let d=.42;d<Math.min(depth-.38,1.52)&&(!valid(p,r)||!line(p,dest,Math.min(.7,r)));d+=.42){
        p=site({x:a.x+(dest.x-a.x)*d/depth,z:a.z+(dest.z-a.z)*d/depth})
      }
    }
    if(dist(p,dest)>s.r.width*.5+1.098||!valid(p,r)||!line(p,dest,Math.min(.7,Math.max(.38,r))))continue
    list.push(p)
    if(list.length<4&&s.r.type==='service'&&dist(p,dest)>1.21){
      // The clear pavement behind the corner may be inaccessible from
      // this side. Also try joining farther inside the same apron.
      list.push(site({x:(p.x+dest.x)*.5,z:(p.z+dest.z)*.5}))
    }
  }
  return list
}
function redirect(d,q,optional){
  const {path,road}=q
  const i=d.stairs?.porch?2:d.stairs?5:0
  const prefix=path.slice(0,i),start=path[i],end=path.at(-1)
  // A clear centre is insufficient at a gate or around a tree. Prefer a
  // shoulder-width margin if an equally short way out exists.
  for(const r of optional?[.709,.684,.57,.522]:[.88,.709,.684,.56,.49,.395,.374]){
    if(!valid(start,r))continue
    let best,cost=Infinity
    const list=targets(end,road,r)
    for(const [index,to] of list.entries()){
      if(index>3&&best)break
      if(index>8&&r>.49)break
      let plan=route(start,to,r)
      if(!plan&&index===0&&r<.4)plan=route(start,to,r,true)
      if(!plan)continue
      const score=calcLength(plan)+plan.length*.39+dist(end,to)*.47
      if(optional&&score>calcLength(path)*1.24+2.6)continue
      if(score>=cost||!pointsClear([...prefix,...plan],.37))continue
      cost=score;best=[...prefix,...plan]
    }
    if(best)return {path:best,r}
    // A long existing detour may skirt a whole block. Keep its useful
    // corners when the direct grid search cannot span the block.
    if(optional&&path.length>3&&list.some(p=>dist(p,end)<.01)){
      const repaired=[...prefix,start]
      for(let j=i+1;j<path.length;j++){
        const leg=route(path[j-1],path[j],r)
        if(!leg)break
        repaired.push(...leg.slice(1))
      }
      if(repaired.at(-1)===end&&calcLength(repaired)<calcLength(path)*1.24+2.6&&pointsClear(repaired,r))
        return {path:repaired,r}
    }
  }
}

const selected=[]
for(const {d,q} of paths){
  if(!q){failed.push([d.id,'missing']);continue}
  const end=q.path.at(-1)
  const all=[...q.path,onRoad(end,q.road)]
  const required=q.force||!pointsClear(all,.37)
  if(required||!pointsClear(all,.705))selected.push({d,q,optional:!required})
}
console.log('Affected',selected.length)
for(const {d,q,optional} of selected){
  const newPath=redirect(d,q,optional)
  if(!newPath&&optional)continue
  if(!newPath){
    console.log('FAILED',d.id,d.b.addr)
    failed.push([d.id,d.b.addr]);continue
  }
  const {path,r}=newPath
  const k=[d.id,round(calcLength(q.path)),round(calcLength(path)),r,path.length,d.b.addr]
  sources.push(k)
  if(limit||k[2]>k[1]*1.4||path.length>9)console.log(...k)
  changed[d.id]=[round(d.x),round(d.z),q.road.id,round(q.depth),...path.flatMap(p=>[round(p.x),round(p.z)])]
}
// A clear 2D route can still start with an abrupt drop from the side
// of a high porch. Recheck even the paths redirected above and send
// them down the treads before turning towards the same road.
let stairTurns=0
for(const {d,q} of paths){
  if(!q||!d.porch)continue
  const row=changed[d.id]
  const before=row?[]:q.path
  if(row)for(let i=4;i<row.length;i+=2)before.push({x:row[i],z:row[i+1]})
  const plan=stepApproach(d,before)
  if(plan===undefined)continue
  if(!plan){failed.push([d.id,d.b.addr,'side of landing']);continue}
  const {path,r}=plan
  if(row)sources.splice(sources.findIndex(a=>a[0]===d.id),1)
  sources.push([d.id,round(calcLength(q.path)),round(calcLength(path)),r,path.length,d.b.addr])
  changed[d.id]=[round(d.x),round(d.z),q.road.id,round(q.depth),...path.flatMap(p=>[round(p.x),round(p.z)])]
  stairTurns++
}
// Some straight paths pass just under a wing mirror when the entire
// forecourt fills up. Shift the pavement end inside the same opening.
// Do this offline and preserve the parking slots, seeds and save keys.
const {insideCar}=await import('../../src/life/math.js')
function crowded(a,b,cars,pad){
  if(!cars.length)return false
  const n=Math.max(1,Math.ceil(dist(a,b)/.1))
  for(let i=0;i<=n;i++){
    const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}
    if(cars.some(c=>insideCar(p,c,pad)))return true
  }
  return false
}
let bayTurns=0
for(const {d,q} of paths){
  if(!q||changed[d.id]||q.path.length!==2||d.porch||d.stairs)continue
  const [a,b]=q.path,l=dist(a,b)
  if(l<3||l>45)continue
  const mx=(a.x+b.x)*.5,mz=(a.z+b.z)*.5,r=l*.5+7
  const cars=w.near(mx,mz,r,'parking').filter(c=>Math.hypot(c.x-mx,c.z-mz)<r)
    .map(c=>({...c,variant:2,speed:0,parked:true,uncrewed:true}))
  if(!crowded(a,b,cars,.81))continue
  const to=targets(b,q.road,.709).find(p=>dist(p,b)<=2.51&&line(a,p,.709)&&
    !crowded(a,p,cars,.9)&&!crowded(p,onRoad(p,q.road),cars,.9))
  if(!to)continue
  changed[d.id]=[round(d.x),round(d.z),q.road.id,round(q.depth),round(a.x),round(a.z),round(to.x),round(to.z)]
  sources.push([d.id,round(l),round(dist(a,to)),.709,2,d.b.addr])
  if(limit)console.log('Pavement shift',d.id,changed[d.id])
  bayTurns++
}
const summary={doors:paths.length,stairTurns,bayTurns,changed:Object.keys(changed).length,failed,margin:counts(sources,p=>p[3])}
console.log(summary)
if(!limit){
  store('walk-bake',{summary,sources})
  store('walk-proposed',changed)
  if(process.argv.includes('--write')&&!failed.length){
    const file=new URL('../../src/geo/access41.json',import.meta.url)
    writeFileSync(file,JSON.stringify({source:w.sourceSha256,walk:changed})+'\n')
  }
}
if(failed.length)process.exitCode=1
