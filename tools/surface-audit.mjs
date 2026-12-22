// Run from the game project, optionally supplying a project directory.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const root=resolve(process.argv[2]||'.')
const from=path=>import(pathToFileURL(resolve(root,path)))
const json=path=>JSON.parse(readFileSync(resolve(root,path)))
const {World,contains}=await from('src/geo/index.js')
const {sections}=await from('src/geo/foreshore.js')
const {stepLevel}=await from('src/geo/shop-steps.js')
const {landingLevel}=await from('src/geo/landing-stage.js')
const {coffeeLevel}=await from('src/geo/coffee-pier.js')
const coast=json('src/geo/banks.json')
const w=new World(json('public/data/world.json'))
const types=new Set(['square','parking','park','forest','grass','playground','industrial','sand','pitch','farmland'])
const stats={profiles:0,edges:0,sampled:0,exposed:0,stairs:w.sites.courtyardSteps.length,steps:0,bridges:0,deck:0,piers:0}
const conflicts={},conflictsRoads={},ground={},bridges={},steps={},piers={}
const log=(map,id,x,z,y,extra)=>{
  map[id]??={n:0,y:0}
  const a=map[id]
  if(!a.n++||Math.abs(y)>Math.abs(a.y))Object.assign(a,{x:+x.toFixed(3),z:+z.toFixed(3),y:+y.toFixed(3),extra})
}
// Compare the solid walking height with the exact terrain masks used in render/coast.js.
// Sample only sloping edges. Concreted quay sections are usually handled by custom meshes.
for(const a of w.areas){
 if(a.type!=='water')continue
 stats.profiles++
 for(const rim of sections(a))for(let i=0;i<rim.length;i++){
   const p=rim[i],q=rim[(i+1)%rim.length]
   if(p.style>=3)continue
   stats.edges++
   for(const t of [.2,.5,.8])for(const offset of [.42,.78]){
     const x=(p.x*(1-t)+q.x*t)*(1-offset)+(p.u*(1-t)+q.u*t)*offset,
       z=(p.z*(1-t)+q.z*t)*(1-offset)+(p.v*(1-t)+q.v*t)*offset
     const y=w.floor(x,z)
     stats.sampled++
     if(y>=-.4||w.blocked(x,z,.33,y))continue
     stats.exposed++
     const k=Math.floor(x/coast.step)+':'+Math.floor(z/coast.step)
     if(!coast.ground[k]||coast.ground[k].some(b=>contains(x,z,b)))log(ground,a.id,x,z,y)
     for(const b of w.layers.areas.at(x,z)){
       if(!types.has(b.type)||x<b.left||x>b.right||z<b.top||z>b.bottom||!contains(x,z,b))continue
       const parts=coast.trim[b.p.slice(0,4).join('/')]??[b]
       if(!parts.some(c=>contains(x,z,c)))continue
       log(conflicts,a.id+':'+b.id,x,z,y,[b.type,b.name])
     }
   }
 }
}
// Sample the rendered outer edges too. A road centre can be on solid
// ground while half of a wider sidewalk overlaps a shore face.
stats.roadEdges=0
for(const s of w.segments){
  const r=s.r
  if(s.quaySteps||r.bridge||r.river||r.beachStair||r.shortSpan||r.walkbridge||
    r.spanApproach||r.landingStage||r.railWalk)continue
  if(!w.near((s.a.x+s.b.x)/2,(s.a.z+s.b.z)/2,s.len/2+18,'water').length)continue
  const soft=!r.passage&&(r.surface==='gravel'||r.surface==='earth')
  const paving=!soft&&r.drive&&r.type!=='service'&&r.type!=='track'&&r.width>4
  const half=soft?r.width*(r.surface==='gravel'?.538:!r.drive?.61:r.width<=4.05?.563:.538):r.width*.5
  const strips=[[half,soft?Math.min(half*.73,1.53):Math.min(r.width*.24,1.35)]]
  if(paving)strips.push([half+1.73,.24])
  for(const [width,pad] of strips){
    const len=s.len+pad*2,count=Math.ceil(len/.4)
    for(let i=0;i<=count;i++)for(const d of [width-.01,.01-width,width-.15,.15-width]){
      const u=len*i/count-pad
      const x=s.a.x+s.dx*u-s.dz*d,z=s.a.z+s.dz*u+s.dx*d
      const y=w.floor(x,z)
      stats.roadEdges++
      if(y<-.235&&!w.blocked(x,z,.35))log(conflictsRoads,s.id,x,z,y,[r.name,r.type,width])
    }
  }
}
// A valid upper landing can lie over the base slab. Look only for missed steps.
for(const [i,s] of w.sites.courtyardSteps.entries()) {
  for(let dx=-.97;dx<1;dx+=.09)for(let dy=.02;dy<1;dy+=.07){
    const u=s.half*dx,v=s.depth*dy,x=s.x+s.nz*u+s.nx*v,z=s.z-s.nx*u+s.nz*v,y=stepLevel(s,x,z)
    if(w.blocked(x,z,.33,y))continue
    stats.steps++
    const diff=w.floor(x,z,y)-y
    if(diff<-.17)log(steps,i,x,z,diff,y)
  }
}
for(const b of [...w.sites.riverBridges,...Object.values(w.sites.localSpans)]){
 if(!b)continue
 stats.bridges++
 for(let d=(b.walk?-b.first:0)+.177;d<=b.length+(b.walk?b.last:0)-.177;d+=.58)for(let k=b.left+.36;k<b.right-.36;k+=.37){
   const {x,z}=b.at(d,k),y=b.deck(d,k),h=w.floor(x,z,y)
   if(w.blocked(x,z,.33,y))continue
   stats.deck++
   if(Math.abs(y-h)>.21)log(bridges,b.name,x,z,h-y,y)
 }
}
for(const [name,level,x0,x1,z0,z1] of [
 ['landing',landingLevel,954,1010,-316,-255],
 ['coffee',coffeeLevel,2250,2310,-1260,-1200]
]){
 for(let x=x0;x<x1;x+=.29)for(let z=z0;z<z1;z+=.29){
   const y=level(x,z)
   if(y==null||w.blocked(x,z,.33,y))continue
   stats.piers++
   const h=w.floor(x,z,y)
   if(Math.abs(h-y)>.13)log(piers,name,x,z,h-y,y)
 }
}
console.log('Sample totals',JSON.stringify(stats))
for(const [name,map] of Object.entries({ground,conflicts,conflictsRoads,steps,bridges,piers})){
 console.log(name,Object.keys(map).length,JSON.stringify(map))
 if(Object.keys(map).length)process.exitCode=1
}
