// Sample every known multi-lane approach on real streets. The radius
// includes a van body's safety pad. A clipped way can extend a few
// metres beyond the playable area at the edge of the OSM extract.
import {pathToFileURL}from 'node:url'
import map from '../public/data/world.json'with{type:'json'}
import {World}from '../src/geo/index.js'
import {runningLanes}from '../src/life/lanes.js'
import {point}from '../src/life/math.js'

export function scanLanes(w,radius=.998){
  let segments=0,probes=0
  const blocked=[],boundary=[]
  const e=w.extent
  for(const s of w.segments){
    const profile=runningLanes(s)
    if(!profile&&!s.r.frontage)continue
    segments++
    const count=profile?.count||1
    for(const dir of s.r.oneway?[1]:[-1,1])for(let i=0;i<count;i++){
      const side=dir*(profile?profile.left+i*profile.w:Math.min(2.1,s.r.width*.25))
      const n=Math.ceil(s.len/.5)
      for(let k=0;k<=n;k++){
        const t=k*s.len/n
        const {x,z}=point(s,t,side)
        probes++
        if(!w.blocked(x,z,radius,0,true))continue
        const edge=x<=e.left+radius||x>=e.right-radius||z<=e.top+radius||z>=e.bottom-radius
        const out=edge?boundary:blocked
        out.push({id:s.id,road:s.r.name,dir,i,x,z,t})
      }
    }
  }
  return {segments,probes,blocked,boundary}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const world=new World(map)
  const {segments,probes,blocked,boundary}=scanLanes(world)
  console.log({segments,probes,blocked:blocked.length,boundary:boundary.length})
  for(const issue of blocked)console.log(JSON.stringify(issue))
  if(blocked.length)process.exitCode=1
}
