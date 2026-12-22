import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'

// A gravel access road on the south side of Mosolova 4–7. The service
// road already has a junction on Lesnaya. Its east end stops at the last
// row of garages rather than crossing the field to the kindergarten.
const rows=[[10439,1,10],[10397,2,13],[10377,1,11],[10423,1,12]]

export function mosolovaLane71(w,vertex){
  const turn=w.segments[40008]?.b
  if(!w.sites.eastAisle70||w.sites.mosolova71||turn?.id!==23252||
      turn.x!==-8402.1||turn.z!==119.4||w.segments[40009].a!==turn)return
  const road={type:'service',width:4.54,drive:true,unmarked:true,surface:'gravel',p:[turn.x,turn.z]}
  w.roads.push(road)
  const site=w.sites.mosolova71={firstSegment:w.segments.length,aisle:[],pads:[],units:[]}
  let a=turn
  for(const [x,z]of [[-8342.74,119.03],[-8268.16,120.56],[-8189.04,121.43]]){
    const b=vertex(x,z),len=Math.hypot(x-a.x,z-a.z)
    const s={id:w.segments.length,r:road,a,b,len,dx:(x-a.x)/len,dz:(z-a.z)/len,freight:0}
    road.p.push(x,z)
    a.links.push(s)
    b.links.push(s)
    w.segments.push(s)
    site.aisle.push(s)
    a=b
  }
  // Existing entrance IDs are assigned before the new spatial index.
  return ()=>{
    for(const s of site.aisle)w.layers.segments.insert(s,s.a.x,s.a.z,s.b.x,s.b.z,road.width*.5)
  }
}

export function mosolovaGround71(w){
  const site=w.sites.mosolova71
  if(!site||site.units.length)return
  for(const id of [16931,16932,16933]){
    const b=w.buildings[id]
    if(b.suburbHome==='ruem'&&b.levels===5)b.lesnaya71=true
  }
  // A shorter, separate shed behind the western return does not
  // open into the garage drive, so it gets neither doors nor a pad.
  const back=w.buildings[10389]
  if(back.type==='yes'&&!back.doors.length&&back.p.length===8){
    site.shed=back
    back.garages71={i:1,n:5,back:true}
    back.h=3.05
    back.levels=1
  }
  const lip=x=>{
    const s=site.aisle.find(s=>x<s.b.x)??site.aisle.at(-1)
    return {x,z:s.a.z+(x-s.a.x)*s.dz/s.dx+1.92}
  }
  const pad=points=>site.pads.push(courtApron(w,{
    p:points.flatMap(({x,z})=>[x,z]),material:'grit',access:false
  }))
  for(const [id,i,n]of rows){
    const b=w.buildings[id]
    if(b.type!=='yes'||b.doors.length||b.p.length!==8)continue
    const e=edge(b.p,i),a=e.point(0),d=e.point(e.length)
    b.garages71={i,n}
    b.levels=1
    b.h=id===10423?3.57:3.34
    b.roofShape='flat'
    site.units.push(b)
    const left=lip(d.x-.26),right=lip(Math.min(a.x+.26,-8189.28))
    pad([a,d,{x:d.x-.105,z:d.z-1.65},left,right,{x:a.x+.115,z:a.z-1.453}])
  }
}
