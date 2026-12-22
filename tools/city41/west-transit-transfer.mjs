// Confirm a human passenger can board and disembark. Survey coordinates in
// the line data can be several metres from a shared shelter. Spawn at the
// physical marker, clear it as on a map teleport, then try the actual doors.
import {w,fixtures,stream,walkers,open,site,dist,tiled} from './access-core.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const {clearArrival}=await import('../../src/destruction.js')
const {publicLines:lines,wireAnchor,shortBody}=await import('../../src/life/transit.js')
const {linesAt,nearPlatform}=await import('../../src/life/departures.js')
const {insideCar}=await import('../../src/life/math.js')
const {Life}=await import('../../src/life/index.js')
await walkers()
const root=new URL('../../../red-city-qa/city41/transit/physical/',import.meta.url)
const file=process.argv[2]
const arrivals=new Map()
if(file)for(const {i,arrivals:entries} of JSON.parse(readFileSync(file))){
  for(const [j,x,z,yaw,offset] of entries)arrivals.set(i+'/'+j,{x,z,yaw,offset})
}
const issues=[],checks=[]
const life=new Life(w,{fixture:(...p)=>fixtures.at(...p)})
const checked=new Set()
for(const m of w.stops.slice().sort(tiled)){
  const linked=linesAt(lines,m)
  if(!linked.length)continue
  stream(m)
  const p={...m,ground:0}
  clearArrival({player:p,world:w,fixtures,open:(x,z)=>open({x,z})},true)
  const marker=nearPlatform({world:w},p,lines)
  const served=new Set(linesAt(lines,marker).map(a=>a.key))
  for(const entry of linked){
    const {key,line:l,stop}=entry
    const location=arrivals.get(key)||wireAnchor(w,l,stop.at)
    const car={...location,line:l,lastPlatform:stop,next:l.stops[(entry.i+1)%l.stops.length],doorsOpen:true,hold:3,
      variant:4,transit:true,hp:100,bus:l.bus,shortBus:shortBody({},l),routeNumber:l.ref,speed:0}
    life.cars=[car]
    life.player=p
    life.requested={...entry,platform:m}
    const boarded=life.board(p)===car
    const overlap=insideCar(p,car,.38)
    const exit=life.disembark(car)
    const safe=exit&&open(exit)&&!insideCar(exit,car,.38)
    const spread=dist(p,car)
    const q={key,ref:l.ref,name:m.name,id:w.stops.indexOf(m),marker:site(m),foot:site(p),bus:site(car),exit:exit&&site(exit),
      served:served.has(key),boarded,safe,overlap,found:!file||arrivals.has(key),distance:+spread.toFixed(2)}
    checked.add(key)
    checks.push(q)
    if(!q.served||!boarded||!safe||overlap||!q.found)issues.push(q)
  }
}
const summary={lines:lines.length,expected:lines.reduce((n,l)=>n+l.stops.length,0),visits:checked.size,checks:checks.length,
  issues:issues.length,missing:checks.filter(p=>!p.found).length,unavailable:checks.filter(p=>!p.served).length,
  unsafe:checks.filter(p=>!p.safe).length,overlap:checks.filter(p=>p.overlap).length,boarding:checks.filter(p=>!p.boarded).length}
console.log(summary)
for(const q of issues.slice(0,20))console.log(q.key,q.ref,q.name,q.id,'boarding',q.boarded,'safe',q.safe,'body',q.overlap,'gap',q.distance)
writeFileSync(new URL(file?'transfer-moving.json':'transfer-static.json',root),JSON.stringify({summary,issues,checks},null,2))
