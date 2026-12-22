// Follow the local road bearings, including the two different legs of
// each bend. A near-right-angle corner requires a longer runout.
import {World} from '../../src/geo/index.js'
import {testDrive} from '../vehicles-drive.mjs'
import data from '../../public/data/world.json' with {type:'json'}
const w=new World(data)
const issues=[]
let count=0,touched=0,passed=0
for(const q of w.sites.liftGates) {
 const links=w.layers.segments.at(q.x,q.z).filter(s=>s.liftGates?.includes(q))
 const bend=links.length===2&&Math.abs(links[0].dx*links[1].dx+links[0].dz*links[1].dz)<.21
 const ends=links.map(s=>{
   const sign=s.a.x===q.x&&s.a.z===q.z?1:-1
   const D=bend?8:6.01
   return {x:q.x+sign*s.dx*D,z:q.z+sign*s.dz*D,radius:1.04}
 })
 if(ends.length===1)ends.push({x:2*q.x-ends[0].x,z:2*q.z-ends[0].z,radius:1.04})
 for(const [variant,rain] of [[0,0],[2,1]]){
  for(const sign of [0,1]){
    const a=ends[sign],b=ends[1-sign]
    const path=[a,q,b]
    const hits=[]
    const r=testDrive(w,{a,b,path},{variant,rain,fixtures:true,parking:true,onImpact:o=>hits.push(o.kind)})
    count++
    if(r.ok)passed++
    if(hits.includes('barrier'))touched++
    if(!r.ok||r.peak||hits.length)issues.push([q.osm,sign,variant,hits,r.ok,+r.peak.toFixed(2),r.reason,r.x?.toFixed(2),r.z?.toFixed(2)])
  }
 }
}
console.log({count,touched,passed,issues:issues.length},JSON.stringify(issues.slice(0,8)))
if(touched||passed!==count||issues.length)process.exitCode=1
