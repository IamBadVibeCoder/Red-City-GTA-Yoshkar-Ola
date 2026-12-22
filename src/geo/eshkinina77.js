import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'
import {retirePorch} from './retire-porch69.js'

// Entry 3 at 5A projects into the overbuild. Keep the porch on its
// nearest full-height wall and leave the drive through the arch clear.
// Residence 5 turns the corner, whereas 5A spans an archway. Keep
// their door numbering separate even where both face the same courtyard.
const houses=[
  [23567,'5',[[4,9.20,1,6763],[4,28.56,2,6764],[5,18.11,3,null]]],
  [23576,'5А',[[0,14.42,1,6777],[0,37.78,2,6776],[0,60.29,3,6775]]],
  [23577,'5А',[[5,22.74,4,6779]]],
  [529,'6А',[[2,13.02,1,3728],[2,35.34,2,3729]]]
]
const schools=[
  [269,523,'улица Эшкинина, 7','Детский сад №37 «Красная шапочка» · корпус 2'],
  [271,526,'улица Эшкинина, 12','Детский сад №37 «Красная шапочка»'],
  [794,3674,'Советская улица, 22А','Детский сад №7 «Золушка»']
]

export function eshkinina77(w){
  if(!w.sites.eshkinina76?.homes||w.sites.eshkinina77)return
  const site=w.sites.eshkinina77={homes:[],schools:[]}
  for(const [id,bid,addr,name]of schools){
    const d=w.doors[id]
    if(d?.b.id!==bid||d.b.addr!==addr)continue
    const t=d.tenants.find(t=>t.type==='kindergarten')
    if(!t)continue
    if(id===794){
      const e=edge(d.b.p,0)
      movePoint(w.layers.doors,d,{...e.point(21.64),nx:e.nx,nz:e.nz})
    }
    d.b.name=t.name=name
    t.addr=addr
    // The overnight nursery lists separate daytime hours for visitors.
    t.branchHours=bid===3674?'Mo-Fr 07:00-19:00':'Mo-Fr 07:30-18:00'
    d.b.nursery77=true
    site.schools.push(d)
  }
  const former=w.doors[6778]
  if(!former?.porch?.estimated||former.b.id!==23577||!houses.every(([id,no,entries])=>{
    const b=w.buildings[id]
    return b?.addr==='улица Эшкинина, '+no&&b.levels===9&&entries.every(([,,,key])=>
      key===null||w.doors[key]?.b===b&&w.doors[key].porch?.estimated)
  }))return
  site.first=w.doors.length
  for(const [id,no,entries]of houses){
    const b=w.buildings[id]
    Object.assign(b,{year:1977,structure:'panel',eshkinina77:no})
    for(const [i,u,n,key]of entries){
      const index=key??w.doors.length
      placeNumberedPorch(w,b,i,u,n,key,key===6776?4:2,'eshkinina77')
      const d=w.doors[index]
      d.porch.number77=no
      site.homes.push(d)
    }
    b.porches.sort((a,b)=>a.i-b.i||a.u-b.u)
  }
  // Existing apartment saves keep referring to their original address.
  retirePorch(w,former,w.doors[6779])
}

// A wide shared landing, two low risers and an independent straight
// ramp on the left. Only the inclined section is bound by handrails.
export function nurseryStairs77(w,steps){
  const houses=w.sites.eshkinina77?.schools
  const main=houses?.find(d=>d.id===794)
  if(main)steps(main,1.278,2.211,1.647,.438,3,main)
  const d=houses?.find(d=>d.id===271)
  if(!d)return
  const {x,z,nx,nz}=d,half=1.779,height=.312,start=1.553
  const rampHalf=.712,u=-half-rampHalf
  const ramp={x:x+nz*u,z:z-nx*u,nx,nz}
  steps(d,start,2.214,half,height,2,d,false)
  steps(ramp,start,5.448,rampHalf,height,0,ramp,false)
  const s=d.nurseryRamp77=ramp.stairs
  for(const k of [-1,1]){
    const a=s.at(k*rampHalf,s.start),b=s.at(k*rampHalf,s.depth)
    const line={a,b,dx:nx,dz:nz,len:s.depth-s.start}
    w.layers.fixed.insert({s:line,r:.045,thinRail:s},a.x,a.z,b.x,b.z,2.5)
  }
}

// Keep both endpoints of the footway. The paved path runs along the
// rear of the perpendicular bays rather than through the parked cars.
export const eshkininaWalk77={62671:[[41],[44.17,-3.96],[62.78,-3.96],[67.36]]}

export function eshkininaBays77(w){
  if(!w.sites.chavaynaBays77||w.sites.eshkininaBays77)return []
  const s=w.segments[6373]
  if(s?.a.x!==1196.1||s.b.z!==409.2)return []
  const point=(u,d)=>[s.a.x+s.dx*u-s.dz*d,s.a.z+s.dz*u+s.dx*d]
  const u=17.601,d=6.213,count=5
  const side=count*1.42+.136,a=s.r.width*.5-.128,b=d+2.993
  const p=[point(u-side,a),point(u+side,a),point(u+side,b),point(u-side,b)].flat()
  const pad=courtApron(w,{p,material:'tar',kerbs:[1,3],access:false})
  w.sites.eshkininaBays77={first:w.parking.length,count,pad}
  return [[-23576,...point(u,d),Math.atan2(s.dz,s.dx),count,true,'unmarked',.82]]
}
