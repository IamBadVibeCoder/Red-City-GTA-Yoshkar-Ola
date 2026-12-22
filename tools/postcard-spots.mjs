import {writeFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {archways} from '../src/geo/arches.js'
import {eastGate} from '../src/geo/bridge-gate.js'
import {treeOfLife} from '../src/geo/park.js'
import {cranes} from '../src/geo/ruem.js'
import {counter} from '../src/geo/baking.js'
import {wheel} from '../src/geo/wheel.js'
import {viewpoint} from './photomap.mjs'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data),s=w.sites
const west=archways[2]
const destinations=[
  ['arch',west.a,2.7,14,.80,-west.angle,48],
  ['wheel',wheel,wheel.axle,57,3.8,-wheel.angle,55],
  ['elk',s.elk,1.81,5.6,1.04,-s.elk.angle,43],
  ['gate',eastGate.at(-.127,9.53),11.9,57,1,-eastGate.angle,53],
  ['tree',treeOfLife,2.66,9,1.85,-treeOfLife.angle,43],
  ['engine',s.locomotive,2.77,20,2.36,-s.locomotive.angle-.35,41],
  ['van',counter,1.75,8,.93,-counter.angle,43],
  ['med',s.fountain,1.76,9,3.57,1.57,45],
  ['cranes',cranes,3.56,8.35,.87,-cranes.angle,61]
]
const points={}
for(const [id,p,y,ideal,surface,front,zoom] of destinations){
  const q={id,x:+p.x.toFixed(2),z:+p.z.toFixed(2),y,ideal,surface,front,zoom,minimum:ideal*.73,radius:ideal*2.35}
  const place=viewpoint(w,q)
  if(!place){console.log('miss',id);continue}
  const {x,z,score}=place
  points[id]={...q,spot:{x,z}}
  console.log(id,score.toFixed(2),x,z,'on',w.location(x,z).street)
}
if(Object.keys(points).length===destinations.length)writeFileSync('src/postcard-spots.json',JSON.stringify(points,null,2)+'\n')
