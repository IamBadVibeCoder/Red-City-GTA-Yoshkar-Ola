// Validate both inside and outside the municipal boundary in the same
// streamed fixture sets players can encounter. One pass per OSM sign.
import {Fixtures}from '../src/destruction.js'
import {World,inside}from '../src/geo/index.js'
import data from '../public/data/world.json'with{type:'json'}
const w=new World(data)
const f=new Fixtures(w),sources=new Set(),byKind={},details=[],seen=new Set()
const label=q=>q.x.toFixed(1)+'/'+q.z.toFixed(1)
let segments=0
for(const collection of [w.lights,w.crossings,w.stops])for(const q of collection){
 sources.add(q)
 f.refresh(q)
 for(const o of f.objects.values()){
   if(seen.has(o.id)||!['sign','stop','light','bin','fence','standard','lamp'].includes(o.kind))continue
   seen.add(o.id)
   const bin=byKind[o.kind]??={checked:0,periphery:0,obstacles:0,edgeObstacles:0}
   const edge=!inside(o.x,o.z,w.cityBoundary)
   bin.checked++
   if(edge)bin.periphery++
   let worst=0,road
   for(const s of w.near(o.x,o.z,17,'segments')){
     if(!s.r.drive)continue
     const u=o.x-s.a.x,v=o.z-s.a.z
     const t=Math.max(0,Math.min(s.len,u*s.dx+v*s.dz))
     const d=Math.hypot(u-t*s.dx,v-t*s.dz),margin=s.r.width*.5-d
     if(margin>worst){road=s;worst=margin}
     segments++
   }
   if(!road)continue
   bin.obstacles++
   if(edge)bin.edgeObstacles++
   details.push({kind:o.kind,where:label(o),road:road.id,street:road.r.name,short:+worst.toFixed(2),outsideCity:edge})
 }
}
for(const q of details)console.log(JSON.stringify(q))
console.log(JSON.stringify({sources:sources.size,segments,byKind}))

if(details.length)process.exitCode=1
