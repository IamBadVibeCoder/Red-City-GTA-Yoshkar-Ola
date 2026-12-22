import {World} from '../../src/geo/index.js'
import {publicLines} from '../../src/life/transit.js'
import {linesAt} from '../../src/life/departures.js'
import {connections} from '../../src/life/connections.js'
import data from '../../public/data/world.json' with {type:'json'}
const w=new World(data),graph=connections({world:w})
const orphans=w.stops.filter(s=>!linesAt(publicLines,s).length)
console.log(JSON.stringify({numbers:new Set(publicLines.map(l=>l.ref)).size,services:publicLines.length,platforms:w.stops.length,
 unnamed:w.stops.filter(p=>p.name==='Остановка').length,
 served:w.stops.length-orphans.length,notServed:orphans.length,wait:graph.places.length,
 entries:graph.entries.length,total:publicLines.reduce((n,l)=>n+l.stops.length,0)}))
if(process.argv.includes('--report'))for(const q of orphans){
 const d=w.nearest(q.x,q.z,70)
 console.log(q.x,q.z,q.name,d?.s.r.name)
}
