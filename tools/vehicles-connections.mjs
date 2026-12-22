// Preflight shared kerbs and changes against the same street obstacles as
// the game. Store only checked arrival points and the short transfer walks.
// Names and directions continue to come from the live route data.
import {readFileSync,writeFileSync}from 'node:fs'
import {trackWood} from '../src/geo/wood.js'
import {World}from '../src/geo/index.js'
import {Fixtures}from '../src/destruction.js'
import {publicLines as lines}from '../src/life/transit.js'
import {linesAt}from '../src/life/departures.js'
import {walkSection,walkClear}from '../src/geo/ride-path.js'
import {gap,point}from '../src/life/math.js'
import {boardingPoint}from './vehicles-transit.mjs'

const w=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const fixtures=new Fixtures(w),fixture=(x,z,r)=>fixtures.at(x,z,r)
const ids=new Map(),sites={},places=[],changes=[],rows=[]
const round=n=>Math.round(n*1e4)/1e4
for(const p of w.stops){
  const entries=linesAt(lines,p)
  if(!entries.length)continue
  trackWood(w,p)
  fixtures.refresh(p)
  for(const entry of entries){
    const {line,stop,key}=entry
    const a=boardingPoint(w,line,stop,fixture)
    if(!a||gap(a,p)>12.5)throw Error('Missing platform '+key+' '+p.name)
    const coords=[round(a.x),round(a.z)],tag=coords.join('/')
    let i=ids.get(tag)
    if(i==null){
      i=ids.size
      ids.set(tag,i)
      places.push(coords)
      rows.push({x:coords[0],z:coords[1],lines:new Set()})
    }
    rows[i].lines.add(line)
    sites[key]=[stop.x,stop.z,i]
  }
}

// Route across a visible stripe when both stops are on its pavements.
// Unlike a through-pedestrian we can afford to check longer diversions
// here: this code is run by the preflight, never on a player's device.
const arterial=s=>s.r.drive&&s.r.width>4.5&&!s.r.bridge&&s.r.type!=='service'
function markedChange(a,b,base){
  const length=base.distance
  if(length<6||base.marked)return base
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2
  let best=base,limit=Math.min(203,length+82)
  const choices=[]
  for(const mark of w.near(x,z,108,'crossings')){
    const road=w.nearest(mark.x,mark.z,4.2,arterial)
    if(!road)continue
    const {s,t}=road,half=s.r.width/2
    const side=p=>(p.z-road.z)*s.dx-(p.x-road.x)*s.dz
    const left=side(a),right=side(b)
    if(left*right>=0||Math.min(Math.abs(left),Math.abs(right))<half-.56)continue
    const sign=Math.sign(left)
    for(const offset of [0,.82,-.82]){
      const enter=point(s,t+offset,(half+.82)*sign)
      const exit=point(s,t+offset,-(half+.82)*sign)
      const cost=gap(a,enter)+gap(enter,exit)+gap(exit,b)
      if(cost<limit)choices.push({s,enter,exit,left,right,cost,side})
    }
  }
  choices.sort((a,b)=>a.cost-b.cost)
  for(const {s,enter,exit,left,right,cost,side}of choices.slice(0,8)){
    if(cost>=limit)break
    if(!walkClear(margin,enter,exit,obstruction)||margin.blocked(enter.x,enter.z,.364))continue
    // Do not let either approach recross the same road diagonally.
    const off=direction=>(x,z,r)=>obstruction(x,z,r)||side({x,z})*Math.sign(direction)<s.r.width/2-.59
    const before=walkSection(margin,a,enter,off(left),{zebra:false,limit:490})
    if(!before)continue
    const after=walkSection(margin,b,exit,off(right),{zebra:false,limit:490})
    if(!after)continue
    const distance=before.distance+gap(enter,exit)+after.distance
    if(distance>=limit)continue
    limit=distance
    best={marked:true,distance,path:before.path.concat(after.path.reverse())}
  }
  return best
}

const margin=Object.create(w)
margin.walkSpacing=.15
margin.blocked=(x,z,r)=>w.blocked(x,z,r+.016)
const obstruction=(x,z,r)=>fixture(x,z,r+.016)
let rejected=0,painted=0
for(let i=0;i<rows.length;i++){
  const a=rows[i]
  for(let j=0;j<i;j++){
    const b=rows[j]
    if(gap(a,b)>158||a.lines.size===1&&b.lines.size===1&&a.lines.has([...b.lines][0]))continue
    const midpoint={x:(a.x+b.x)/2,z:(a.z+b.z)/2}
    trackWood(w,midpoint)
    fixtures.refresh(midpoint)
    let part=walkSection(margin,a,b,obstruction,{limit:1250})
    if(!part||part.distance>203){console.log('Gap',i,j,part?.distance);rejected++;continue}
    part=markedChange(a,b,part)
    const path=part.path.slice(1,-1).flatMap(n=>[round(n.x),round(n.z)])
    changes.push([i,j,Math.ceil(part.distance),part.marked?1:0,...path])
    if(part.marked)painted++
  }
}
const data=JSON.stringify({sites,places,changes})
const expected=lines.reduce((n,line)=>n+line.stops.length,0)
const file=new URL('../src/life/boarding-sites.json',import.meta.url)
if(Object.keys(sites).length!==expected)throw Error('Missing visits')
if(process.argv.includes('--write'))writeFileSync(file,data+'\n')
else if(readFileSync(file,'utf8').trim()!==data)throw Error('Re-check the changed platforms with --write')
console.log({visits:expected,places:places.length,changes:changes.length,painted,rejected,bytes:data.length})
