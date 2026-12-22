import {w,fixtures,stream,walkers,open,site,dist,tiled} from './access-core.mjs'
import {writeFileSync} from 'node:fs'
const {clearArrival}=await import('../../src/destruction.js')
const {publicLines:lines,wireAnchor,shortBody}=await import('../../src/life/transit.js')
const {linesAt,nearPlatform}=await import('../../src/life/departures.js')
const {transitLength,transitWidth}=await import('../../src/life/transit-doors.js')
await walkers()
const root=new URL('../../../red-city-qa/city41/transit/physical/',import.meta.url)
const proposed=process.argv.includes('--proposed')
const stops=[
 [1658.6,451.3,1662.7,452.9,'Магазин Олимп'],
 [-562.5,1281.5,-565.2,1283.6,'Вокзал'],
 [2231.8,1011.6,2230.7,1011.2,'улица Кирова']
]
if(proposed)for(const [a,b,x,z,name] of stops){
  const n=w.stops.find(p=>p.x===a&&p.z===b)
  if(!n)continue
  if(Math.floor(a/128)!==Math.floor(x/128)||Math.floor(b/128)!==Math.floor(z/128))
    throw Error('Cross-tile replacement needs reindex')
  Object.assign(n,{x,z,name})
}
const issues=[],fixed=[],platforms=[],visited=new Set()
for(const m of w.stops.slice().sort(tiled)){
  const linked=linesAt(lines,m)
  if(!linked.length)continue
  stream(m)
  const p={...m,ground:0}
  clearArrival({player:p,world:w,fixtures,open:(x,z)=>open({x,z})},true)
  const at=nearPlatform({world:w},p,lines),here=nearPlatform({world:w},m,lines)
  const visible=new Set(linesAt(lines,at).map(a=>a.key))
  const row={...site(m),name:m.name,id:w.stops.indexOf(m),calls:linked.length,refs:linked.map(a=>a.number),
    player:site(p),blocked:w.blocked(m.x,m.z,.33),trapped:!open(p),found:here===m,served:linked.every(a=>visible.has(a.key))}
  platforms.push(row)
  if(!row.blocked&&!row.trapped&&row.found&&row.served)for(const t of linked)visited.add(t.key)
  else issues.push({...row,alias:at?.name})
  if(stops.some(([x,z,a,b])=>m.x===x&&m.z===z||m.x===a&&m.z===b)){
    const contacts=[]
    for(const {line:l,stop} of linked){
      const car={variant:4,transit:true,hp:100,bus:l.bus,shortBus:shortBody({},l),routeNumber:l.ref,speed:5}
      const span=transitLength(car)*.5-1.06,r=transitWidth(car)*.5-.085
      for(let d=-38;d<38;d+=.125){
        const q=wireAnchor(w,l,(stop.at+d+l.length)%l.length)
        for(const t of [-span,-span*.5,0,span*.5,span]){
          const x=q.x+t*Math.sin(q.yaw),z=q.z-t*Math.cos(q.yaw)
          const o=fixtures.at(x,z,r)
          if(o&&!contacts.some(a=>a[1]===o.id))contacts.push([l.ref,o.id])
        }
      }
    }
    fixed.push({...row,contacts})
  }
}
const missing=[]
for(const [i,l] of lines.entries())for(const [j,s] of l.stops.entries()){
  if(!visited.has(i+'/'+j))missing.push({i,j,ref:l.ref,name:s.name,...site(s)})
}
const summary={lines:lines.length,platforms:platforms.length,visits:visited.size,issues:issues.length,missing:missing.length}
console.log(summary,fixed)
const file=proposed?'signs-revision':'signs-world'
writeFileSync(new URL(file+'.json',root),JSON.stringify({summary,fixed,issues,missing,platforms},null,2)+'\n')
if(proposed)writeFileSync(new URL('legacy-aprons.json',root),JSON.stringify({stops,pads:[]},null,2)+'\n')
