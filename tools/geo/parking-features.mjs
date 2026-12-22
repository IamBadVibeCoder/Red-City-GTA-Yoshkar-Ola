import {readFileSync} from 'node:fs'
import {World} from '../../src/geo/index.js'
import {approachPath} from '../../src/geo/walk.js'

const w=new World(JSON.parse(readFileSync(new URL('../../public/data/world.json',import.meta.url))))
const paths=[]
for(const d of w.doors){
  const q=approachPath(w,d)
  paths.push([d.porch||d,...q.path].map(p=>[p.x,p.z]))
}
const fixed=[...new Set([...w.layers.fixed.bins.values()].flat())].filter(o=>!o.parkingLight).map(o=>
  o.s?[o.r,o.s.a.x,o.s.a.z,o.s.b.x,o.s.b.z]:[o.r,o.x,o.z])
for(const b of w.sites.plotFence)fixed.push([1.252,b.x,b.z])
console.log(JSON.stringify({paths,fixed}))
