import {edge} from './blocks.js'
import {installRetail} from './retail47.js'
import {movePoint} from './branches.js'
import {lay} from './walk.js'
import {courtApron} from './court-aprons.js'

const previous={1350:[-3067.403,44.493],559:[-3088.478,-77.982]}
const renamed=[[1350,'Магнит','Семол','supermarket','dairy']]
const shopRow=[
  [0,'bakery',7,1.879,[['Хлебница','07:00-21:00','bakery']]],
  [0,'maksavit',8,19.297,[['Максавит','08:00-21:00','pharmacy']]],
  [0,'barber',8,22.34,[['Чёрный Квадрат','09:00-21:00','hairdresser']]],
  [1350,'dairy',8,33.419,[
    ['Семол','Mo-Sa 08:00-20:00; Su 08:00-19:30'],
    ['Йола-маркет','Mo-Fr 08:00-13:00,13:30-20:00; Sa,Su 08:00-13:00,13:30-19:30']]],
  [0,'canteen',8,41.715,[['Народная столовая','07:00-19:00','cafe']]]
]
const houseRow=[
  [0,'driving',0,1.836,[['Автошкола Джим','Mo-Fr 09:00-18:00','driving_school']]],
  [0,'medical',0,33.078,[['Йошкар-Олинский медицинский колледж','Mo-Fr 08:00-12:00,13:00-17:00','college']]],
  [0,'chemist',0,67.192,[['Эмгудо Аптека №73','08:00-20:00','pharmacy']]],
  [559,'pickup',1,10.332,[['Ozon','09:00-21:00']]],
  [0,'photo',3,2.484,[['ProFoto','Mo-Fr 10:00-17:00','photo']]]
]

// Two separate pairs of doors are about three metres apart. The lattice
// for generic shopfronts reserves 4.41 m even when there are no stairs.
function measured(w,b,i,u){
  const e=edge(b.p,i)
  if(u<1.46||u>e.length-1.46)return
  const p=e.point(u)
  if(b.doors.some(d=>Math.hypot(p.x-d.x,p.z-d.z)<2.79))return
  const d={id:w.doors.length,...p,nx:e.nx,nz:e.nz,b,estimated:true,tenants:[]}
  for(const v of [.69,1.17,1.75,2.01,2.93]){
    const q=e.point(u,v)
    if(w.blocked(q.x,q.z,.49))return
  }
  if(lay(w,d))return d
}

function apron(w,e,a,b,z,far,material='tar'){
  const p=[e.point(a,far),e.point(b,far),e.point(b,z),e.point(a,z)].flatMap(t=>[t.x,t.z])
  courtApron(w,{p,material})
}

export function prokhorova74(w,contains){
  const out=[],k=w.buildings[10585],b=w.buildings[1128]
  if(!w.sites.prokhorova73||w.sites.prokhorova74||w.doors[1350]?.b!==k||w.doors[559]?.b!==b||
    !k.otherAddress||b.addr!=='улица Прохорова, 24')return out
  const site=w.sites.prokhorova74={first:w.doors.length,earlier:[],doors:[],gates:{}}
  for(const [house,rows] of [[k,shopRow],[b,houseRow]])
    installRetail(w,house,rows,contains,out,'prokhorova74',previous,renamed,measured)
  for(const d of site.doors){
    const {key}=d.prokhorova74
    site.gates[key]=d
    for(const t of d.tenants){
      if(d.b===k)t.addr=k.otherAddress
      if(!previous[d.id])continue
      t.savedTill??=[t.x,t.z,t.name].join('|')
      const depth=t.type==='convenience'?2.729:2.013
      const at={x:d.x-d.nx*depth,z:d.z-d.nz*depth}
      if(contains(at.x,at.z,d.b))movePoint(w.layers.pois,t,at)
    }
  }
  if(site.gates.chemist&&site.gates.pickup){
    const street=edge(b.p,0)
    apron(w,street,61.598,street.length+3.546,-.018,3.988,'stone')
    apron(w,edge(b.p,1),.012,12.479,-.015,3.546,'stone')
    apron(w,street,30.963,35.187,-.019,3.116,'stone')
  }
  if(site.gates.canteen){
    apron(w,edge(k.p,7),-.41,4.677,-.022,5.335)
    apron(w,edge(k.p,8),-.23,57.842,-.019,5.917)
  }
  return out
}

export function prokhorovaSteps74(w,steps){
  const g=w.sites.prokhorova74?.gates
  if(!g)return
  if(g.bakery)steps(g.bakery,1.057,1.738,1.527,.338,2,g.bakery,false)
  if(g.canteen)steps(g.canteen,1.867,2.635,1.552,.353,2,g.canteen)
  if(g.medical)steps(g.medical,1.173,2.685,1.318,.76,5,g.medical)
  if(g.pickup)steps(g.pickup,.956,1.716,1.276,.369,2,g.pickup,false)
  if(g.chemist){
    const d=g.chemist
    const at=steps(d,1.392,2.659,1.488,.552,4,d,false)
    const s=d.stairs
    // Open the side of the landing next to the ramp. The rail starts
    // at the first stair so it cannot block a wheelchair at the top.
    for(const side of [-1,1]){
      const u=side*s.half,v=side>0?s.start:0
      const line={a:at(u,v),b:at(u,s.depth),dx:s.nx,dz:s.nz,len:s.depth-v}
      w.layers.fixed.insert({s:line,r:.044,thinRail:s},line.a.x,line.a.z,line.b.x,line.b.z,5.08)
    }
    const ramp={...at(s.half,.74),nx:d.nz,nz:-d.nx}
    steps(ramp,0,3.588,.652,s.height,0,ramp)
    d.prokhorova74.ramp=ramp.stairs
  }
}
