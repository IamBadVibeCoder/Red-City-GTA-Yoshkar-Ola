// Receives one OSM suitability code per segment from freight.py. Do all
// geometric checks here so phones only decode a sparse set of ranges.
import {readFileSync,writeFileSync} from 'node:fs'
import {World} from '../../src/geo/index.js'
import {heavySpecs} from '../../src/vehicles/heavy-spec.js'

// This table addresses world.json only. Extra sheets are linked and their
// changes of edge status applied afterwards, without renumbering this map.
const world=new World(JSON.parse(readFileSync(new URL('../../public/data/world.json',import.meta.url))),{frontier:null})
const segments=world.segments.slice(0,world.osmSegmentCount)
const {extent}=world, codes=JSON.parse(readFileSync(0,'utf8'))
if(codes.length!==segments.length) throw Error('OSM and game graphs do not match')

function border(p) {
  return Math.min(p.x-extent.left,extent.right-p.x,p.z-extent.top,extent.bottom-p.z)<.2
}
function fits(s,heavy) {
  const offset=s.r.oneway?0:Math.min(2.1,s.r.width*.25)
  const {width,height}=heavy?heavySpecs.tipper:heavySpecs.lorry
  const body=.5*width+.096, roof=heavy?height+.152:heavySpecs.bread.height+.155
  const start=border(s.a)?5:0,end=s.len-(border(s.b)?5:0)
  const count=Math.max(1,Math.ceil((end-start)/.84))
  if(end<=start)return false
  for(const sign of s.r.oneway?[1]:[-1,1]){
    for(let i=0;i<=count;i++){
      const t=start+(end-start)*i/count
      const x=s.a.x+t*s.dx-sign*offset*s.dz,z=s.a.z+t*s.dz+sign*offset*s.dx
      if(world.blocked(x,z,body,0,true)||world.clearance(x,z,body)<roof)return false
    }
  }
  return true
}
function classify(){
  let reduced=0,blocked=0
  for(const s of segments){
    let k=codes[s.id]
    if(k>1&&!fits(s,true)){k=1;reduced++}
    if(k===1&&!fits(s,false)){k=0;blocked++}
    s.freight=k
  }
  console.log({reduced,blocked})
}
function trim(level){
  const keep=s=>s.freight>=level
  // Every permitted direction must allow a forward turn. For a one-way
  // street check that traffic can also arrive from the preceding link.
  const follows=(s,dir,incoming=false)=>{
    const end=dir>0?s.b:s.a
    return border(end)||end.links.some(q=>{
      if(!keep(q)||q===s)return false
      const sign=q.a===end?1:-1
      if(q.r.oneway&&sign!==(incoming?-1:1))return false
      return (s.dx*q.dx+s.dz*q.dz)*dir*sign>-.48
    })
  }
  const queue=segments.filter(keep)
  let removed=0
  while(queue.length){
    const s=queue.pop()
    if(!keep(s)||follows(s,1)&&follows(s,-1,s.r.oneway))continue
    s.freight=level-1
    removed++
    for(const n of [s.a,s.b])for(const q of n.links)if(keep(q))queue.push(q)
  }
  // An isolated roundabout may pass the no-dead-end rule by itself.
  const seen=new Set(),groups=[]
  for(const first of segments){
    if(!keep(first)||seen.has(first))continue
    const list=[first]
    seen.add(first)
    let length=0
    for(let i=0;i<list.length;i++){
      const s=list[i]
      length+=s.len
      for(const n of [s.a,s.b]){
        for(const q of n.links)if(keep(q)&&!seen.has(q)){
          seen.add(q)
          list.push(q)
        }
      }
    }
    groups.push({list,length})
  }
  groups.sort((a,b)=>b.length-a.length)
  for(const group of groups.slice(1))for(const s of group.list)s.freight=level-1
  console.log({level,removed,groups:groups.map(g=>Math.round(g.length)).slice(0,12)})
}
classify()
trim(2)
trim(1)
const runs=[]
let pairs=0
for(let i=0;i<segments.length;){
  const code=segments[i].freight,start=i++
  while(i<segments.length&&code===segments[i].freight)i++
  if(code)runs.push(start,i,code)
}
for(const code of [1,2,3]){
  const list=segments.filter(s=>s.freight===code)
  const length=list.reduce((a,s)=>a+s.len,0)
  console.log({code,n:list.length,metres:Math.round(length),streets:new Set(list.map(s=>s.r.name).filter(Boolean)).size})
  pairs+=list.length
}
if(pairs<1000)throw Error('Insufficient coverage')
const packed={source:world.sourceSha256,count:segments.length,runs}
writeFileSync(new URL('../../src/geo/freight.json',import.meta.url),JSON.stringify(packed)+'\n')
