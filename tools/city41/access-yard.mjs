// Replay the courtyard approaches and exits around the adjusted façades.
// Branches are tested from both ends of a road irrespective of the order
// in which the map author traced it.
import {w,fixtures,walkers,open,stream,site,round,cause,dist,counts,store,headroom,along,location,driveable} from './access-core.mjs'
import {replay} from './access-sim.mjs'
await walkers()
export const pavlenko=[9481,23944,19915,9480,9482,9485,9486,19917,19918,9487,23943,88725,88731]
const ids=process.argv.find(s=>s.startsWith('--road='))?.slice(7)?.split(',').map(Number)||pavlenko
const rows=[],keys=new Set(),pedestrian=[]
for(const id of ids){
  const s=w.segments[id]
  if(!driveable(s)){
    for(const dir of [1,-1]){
      const n=Math.ceil(s.len/.12)
      let y=w.floor(...Object.values(site(dir>0?s.a:s.b)))
      for(let i=0;i<=n;i++){
        const p=along(s,(dir>0?i:n-i)*s.len/n)
        stream(p)
        if(!open(p,y)||headroom(p,y)<1.86)pedestrian.push({id,dir,...site(p),hit:cause(p,.33,false,y)})
        y=w.floor(p.x,p.z,y)
      }
    }
    continue
  }
  for(const dir of s.r.oneway?[1]:[1,-1]){
    const node=dir>0?s.b:s.a
    for(let i=0,n=Math.ceil(s.len/22);i<n;i++){
      const p=along(s,(i+.5)*s.len/n)
      rows.push([id,dir,0,p.x,p.z,'road','sedan'])
    }
    for(const next of node.links){
      if(next===s||!driveable(next))continue
      const sign=next.a===node?1:-1
      if(dir*sign*(s.dx*next.dx+s.dz*next.dz)<-.82)continue
      const add=(a,d,b)=>{
        const key=a.id+','+d+','+b.id
        if(keys.has(key)||d<0&&a.r.oneway)return
        keys.add(key)
        rows.push([a.id,d,b.id,node.x,node.z,'bend','sedan'])
      }
      if(sign>0||!next.r.oneway)add(s,dir,next)
      if(!s.r.oneway||dir<0)add(next,-sign,s)
    }
  }
}
const results=rows.flatMap(row=>[replay(row),replay(row,'van'),replay(row,'sedan',true)])
const problems=results.filter(p=>!p.ok||!p.initialFit)
const summary={ids,rows:rows.length,bends:keys.size,runs:results.length,vehicles:results.reduce((a,b)=>a+b.vehicles,0),failed:problems.length,paths:pedestrian.length}
console.log(summary)
if(problems.length)console.table(problems.slice(0,20).map(({s,dir,to,lead,vehicles,initialFit,contact})=>({s,dir,to,lead,vehicles,initialFit,contact:contact?.kind})))
store(ids===pavlenko?'yard-pavlenko':'yard-sample',{summary,pedestrian,problems,results})
