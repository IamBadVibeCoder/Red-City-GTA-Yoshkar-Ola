import {World} from '../src/geo/index.js'
import {throughRoute} from '../src/life/railway-line.js'
import {nearest,linkAt,railPoint} from '../src/life/railway.js'
import data from '../public/data/world.json' with {type:'json'}
import assert from 'node:assert/strict'

// Fixed rail positions, 95 bodies around the leading car. This isolates
// the cost of projecting traffic onto the braking envelope from rendering.
const r=throughRoute(new World(data)),pose={}
const frames=Array.from({length:1200},(_,i)=>{
  const at=r.east+(i+.5)*(r.west-r.east)/1200,dir=(i%2?1:-1)
  const lo=linkAt(r,at+(dir>0?-30:-404)),hi=linkAt(r,at+(dir>0?404:30))
  const bodies=Array.from({length:95},(_,k)=>{
    const point=railPoint(r,at+dir*(5+3.36*k))
    point.x+=Math.cos(i+.78*k)*8.12
    point.z+=Math.sin(i-.81*k)*9.34
    return point
  })
  return {lo,hi,bodies}
})
function sample(frames,local){
  const times=[]
  let total=0
  for(const {lo,hi,bodies} of frames){
    const t=performance.now()
    for(const p of bodies)total+=local?nearest(r,p,pose,lo,hi):nearest(r,p,pose)
    times.push(performance.now()-t)
  }
  times.sort((a,b)=>a-b)
  return {total,median:times[times.length>>1],p95:times[Math.floor(times.length*.95)]}
}
for(const mode of [true,false])sample(frames.slice(0,128),mode)
const full=sample(frames,false),window=sample(frames,true)
assert.equal(window.total,full.total)
console.log({links:r.links.length,frames:frames.length,bodies:frames[0].bodies.length,full,window})
