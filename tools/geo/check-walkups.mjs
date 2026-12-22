import {readFileSync,writeFileSync} from 'node:fs'
import {World} from '../../src/geo/index.js'
import {approachPath,lay} from '../../src/geo/walk.js'

const world=new World(JSON.parse(readFileSync(new URL('../../public/data/world.json',import.meta.url))))
const summary={doors:world.doors.length,direct:0,turns:0,notFound:0}
const blocked=[],records={}
const compiling=process.argv.includes('--build')
for(const d of world.doors){
  let q=compiling?lay(world,d):approachPath(world,d)
  if(compiling&&!q){
    q=lay(world,d,true)
    if(q) records[d.id]={x:d.x,z:d.z,segment:q.road.id,depth:q.depth,p:q.path.map(p=>[+p.x.toFixed(3),+p.z.toFixed(3)])}
  }
  if(q) {
    if(q.path.length>2)summary.turns++
    else summary.direct++
  } else {
    blocked.push([d.id,d.b.addr||d.b.name,d.x,d.z])
    summary.notFound++
  }
}
if(compiling)writeFileSync(new URL('../../src/geo/walk-detours.json',import.meta.url),JSON.stringify(records)+'\n')
console.log(summary)
if(process.argv.includes('--details'))console.table(blocked)
