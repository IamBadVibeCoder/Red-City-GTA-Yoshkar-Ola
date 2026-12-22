// Sweep door approaches against the maximum footprint in every parking
// bay, including empty and currently streamed-out ones. Separate loose
// comfort checks from actual contact with a pedestrian capsule. Node 22.
import {w,fixtures,stream,tiled,site,store,along,dist} from '../city41/access-core.mjs'
const {insideCar}=await import('../../src/life/math.js')
const {slotKey}=await import('../../src/life/bays.js')
const {exitPoint}=await import('../../src/life/alarm.js')
const {approachPath}=await import('../../src/geo/walk.js')

const cars=new Map(w.parking.map((p,i)=>[p,{...p,slot:slotKey(p),index:i,variant:2,speed:0,parked:true,uncrewed:true}]))
const nearby=(a,r)=>w.near(a.x,a.z,r,'parking').filter(p=>dist(p,a)<r).map(p=>cars.get(p))
const life={world:w,cars:[],people:[],hooks:{fixture:(...p)=>fixtures.at(...p)}}
const contact=[],comfort=[],badExit=[],missing=[]
let steps=0,probes=0
for(const d of w.doors.slice().sort(tiled)){
  const q=approachPath(w,d)
  const data={id:d.id,b:d.b?.id,address:d.b?.addr,road:q?.road.id}
  if(!q){missing.push(data);continue}
  stream(d)
  const pref=w.safe(d.x+1.74*d.nx,d.z+1.74*d.nz)
  life.cars=nearby(pref,16)
  const exit=exitPoint(life,pref,d)
  if(dist(exit,d)>4.8||life.cars.some(c=>insideCar(exit,c,.49)))badExit.push({...data,...site(exit)})
  const p=q.path.at(-1),s=q.road,t=Math.max(0,Math.min(s.len,s.dx*(p.x-s.a.x)+s.dz*(p.z-s.a.z)))
  const path=[...q.path,along(s,t)],record=new Map()
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],gap=dist(a,b),n=Math.max(1,Math.ceil(gap/.12))
    const local=nearby({x:(a.x+b.x)*.5,z:(a.z+b.z)*.5},gap*.5+4.4)
    for(let j=0;j<=n;j++){
      const point={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
      steps++
      for(const c of local){
        probes++
        if(!insideCar(point,c,.81))continue
        const direct=insideCar(point,c,.37)
        const old=record.get(c)
        if(old&&(!direct||old.direct))continue
        record.set(c,{...data,...site(point),slot:c.slot,bay:c.index,car:site(c),direct,extended:i===path.length-1,spawn:(c.slot&511)<=185})
      }
    }
  }
  for(const entry of record.values())(entry.direct?contact:comfort).push(entry)
}
const affected=records=>new Set(records.map(r=>r.id)).size
const summary={doors:w.doors.length,bays:cars.size,steps,probes,missing:missing.length,badExit:badExit.length,
  direct:affected(contact),directInSeed:affected(contact.filter(x=>x.spawn)),comfort:affected(comfort),
  atNewBays:affected([...contact,...comfort].filter(x=>x.bay>=8146))}
console.log(summary)
store('occupied',{summary,missing,badExit,contact,comfort})
