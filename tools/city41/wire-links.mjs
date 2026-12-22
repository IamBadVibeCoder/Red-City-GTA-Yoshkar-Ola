// Some turning wires follow a service-specific path through an intersection.
// Associate each of those spans with one road mesh (including roadChunks).
// The collectors continue to use their own exact geometry on these curves.
import {World} from '../../src/geo/index.js'
import {roadChunks} from '../../src/render/road-tiles.js'
import {transitLines} from '../../src/life/transit.js'
import {surfaceKind} from '../../src/render/road-soil.js'
import map from '../../public/data/world.json' with {type:'json'}
import {writeFileSync} from 'node:fs'
const w=new World(map)
const key=(x,z)=>Math.round(x*10)*1_000_000+Math.round(z*10)
const seen=new Set(),extra=[],missing=[]
function drawn(r){
  return r.drive&&!r.railWalk&&!r.landingStage&&!r.walkbridge&&!r.spanApproach&&
    !r.shortSpan&&!r.beachStair&&!r.riverWalk&&!r.viaduct&&(r.river||surfaceKind(r)<0)
}
for(const s of w.segments){
  if(!drawn(s.r)||s.quaySteps)continue
  for(const part of roadChunks(s)){
    const a=key(part.a.x,part.a.z),b=key(part.b.x,part.b.z)
    seen.add(a+'/'+b);seen.add(b+'/'+a)
  }
}
let far=0
for(const line of transitLines)for(const s of line.sections){
  const a=key(s.x,s.z),b=key(s.x+s.len*s.u,s.z+s.len*s.v)
  if(seen.has(a+'/'+b))continue
  const x=s.x+s.len*s.u/2,z=s.z+s.len*s.v/2
  const match=w.nearest(x,z,50,r=>drawn(r.r)&&!r.quaySteps)
  if(!match){missing.push([line.ref,x,z]);continue}
  far=Math.max(far,match.d)
  const d=q=>Math.hypot((q.a.x+q.b.x)/2-x,(q.a.z+q.b.z)/2-z)
  const road=roadChunks(match.s).slice().sort((a,b)=>d(a)-d(b))[0]
  extra.push([key(road.a.x,road.a.z),key(road.b.x,road.b.z),a,b])
  seen.add(a+'/'+b)
}
console.log({extra:extra.length,far,missing:missing.slice(0,5)})
if(missing.length)throw Error('Missing road for contact wire')
writeFileSync('src/vehicles/wire-links41.json',JSON.stringify({source:w.sourceSha256,extra})+'\n')
