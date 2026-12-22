import {addressDoors,spreadPins,clusterView} from '../src/geo/choose-entry.js'
import {World} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data)
const groups=w.buildings.filter(b=>b.addr&&b.doors.length).map(b=>addressDoors(w,b)).filter(e=>e.length)
for(const [width,height] of [[352,320],[347,304],[395,335],[522,375],[847,648]]){
  let margin=Infinity,largest=0,count=0,overlap=0,drop=0,buttons=0,example=[]
  for(const e of groups){
    count++;largest=Math.max(largest,e.length)
    const v=clusterView(e,width,height)
    const p=spreadPins(e,v)
    if(e.length!==p.length)drop++
    if(p.some((t,i)=>p.some((q,j)=>i!==j&&Math.hypot(q.x-t.x,q.y-t.y)<29))){
      overlap++
      if(example.length<2)example.push([e[0].b.id,e[0].b.addr,e.length])
    }
    const compact=height<=320
    if(p.some(t=>t.x>width-(compact?113:75)&&Math.abs(t.y-height*.52)<(compact?68:110)||t.x>width-75&&t.y<65))buttons++
    for(const t of p)for(const r of p)if(t!==r)margin=Math.min(margin,Math.hypot(t.x-r.x,t.y-r.y))
  }
  console.log(JSON.stringify({width,height,largest,count,drop,overlap,buttons,margin,example}))
  if(drop||overlap||buttons)process.exitCode=1
}
