// Look for a blockage from one edge of a walking path to the other.
// A lamp in the centre of a wide plaza is not a blocked connection.
// Separately account for dead ends at buildings, where a path can be
// traced to the wall in the source map but the playable point is outside.
import {w,walkers,open,stream,tiled,site,round,cause,dist,counts,store,headroom,along,location} from './access-core.mjs'
await walkers()
const {overpass}=await import('../../src/geo/railway.js')
const {footOffset}=await import('../../src/life/pavement.js')
// Both station spans begin after the upper landing. Starting them at
// street level probes the five columns underneath the deck instead.
function floor(s,p){
  if(s.underway)return w.floor(p.x,p.z,-2.97)
  const upper=s.r.viaduct||s.r.railFlight||s.r.riverWalk||s.r.beachStair
  const base=upper?8:s.id===778||s.id===779?overpass.high:0
  return w.floor(p.x,p.z,base)
}
const limit=process.argv.find(s=>s.startsWith('--only='))?.slice(7)
const indoor=w.segments.filter(s=>s.indoor)
const paths=w.segments.filter(s=>!s.r.drive&&!s.indoor&&(!limit||limit.split(',').includes(String(s.id))))
  .map(s=>({s,...along(s,s.len/2)})).sort(tiled)
const step=.34
const affected=[],spans=[],deflect=[]
let steps=0,metres=0,misses=0
function clear(p,y){
  ++steps
  stream(p)
  return open(p,y)&&headroom(p,y)>1.85
}
function full(s,t,p,y){
  if(s.a.footIsland||s.b.footIsland){
    for(const d of [-.21,.21])if(clear(along(s,t,footOffset(s,t,d)),y))return false
  }
  const half=Math.max(0,Math.min(7,s.r.width*.5-.33))
  const n=Math.max(1,Math.ceil(half/.265))
  for(let i=1;i<=n;i++)for(const d of [1,-1]){
    const q=along(s,t,d*half*i/n)
    if(clear(q,y))return false
  }
  return true
}
function record(s,u,t){
  const p=along(s,u),g=floor(s,p)
  const hit=headroom(p,g)<1.85?{kind:'ceiling'}:cause(p,.33,false,g)
  const dead=(u<=1.4&&s.a.links.length===1)||(s.len-t<=1.4&&s.b.links.length===1)
  return {s:s.id,type:s.r.type,bridge:s.r.bridge||undefined,road:s.r.name||undefined,width:s.r.width,
    begin:round(u),end:round(t),length:round(s.len),span:round(t-u),dead,hit,...site(p),place:location(p)}
}
for(const {s} of paths){
  const n=Math.max(1,Math.ceil(s.len/step))
  let y=floor(s,s.a),first=-1,from=-1,rows=0
  metres+=s.len
  for(let i=0;i<=n;i++){
    const t=i*s.len/n,p=along(s,t)
    const free=clear(p,y)
    if(!free){
      ++misses
      if(first<0)first=t
    }
    const blocked=!free&&full(s,t,p,y)
    if(blocked){
      if(from<0)from=t
    }else if(from>=0){
      spans.push(record(s,from,(i-1)*s.len/n))
      rows++;from=-1
    }
    y=w.floor(p.x,p.z,y)
  }
  if(from>=0){spans.push(record(s,from,s.len));rows++}
  if(first>=0){
    affected.push(s.id)
    if(!rows)deflect.push(record(s,first,first))
  }
}
const priority=spans.filter(r=>!r.dead).sort((a,b)=>b.span-a.span)
const exposed=[]
for(const s of indoor){
  const n=Math.max(2,Math.ceil(s.len/.13))
  for(let i=0;i<=n;i++){
    const p=along(s,s.len*i/n)
    if(!w.blocked(p.x,p.z,.33)){exposed.push(s.id);break}
  }
}
const summary={paths:paths.length,indoor:indoor.length,exposed,metres:Math.round(metres),steps,misses,affected:affected.length,
  deflect:deflect.length,narrowKinds:counts(deflect),blocked:affected.length-deflect.length,
  spans:spans.length,kinds:counts(spans),interior:priority.length,interiorKinds:counts(priority)}
console.log(summary)
store(limit?'paths-sample':'paths',{summary,spans,priority,deflect,indoor:indoor.map(s=>[s.id,s.indoor])})
