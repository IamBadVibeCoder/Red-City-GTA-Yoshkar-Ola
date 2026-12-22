import {placeNumberedPorch} from './medvedevo-homes41.js'
import {edge} from './blocks.js'
import {installRetail} from './retail47.js'
import {courtApron} from './court-aprons.js'

const postalHours='Mo-Fr 10:00-13:00,14:00-18:00; Sa 10:00-14:00'
const outfits='Mo-Fr 10:00-19:00; Sa-Su 10:00-17:00'
const groups=[
  [19132,[
    [0,'arcade',0,24.81,[
      ['Головные уборы',outfits,'fashion_accessories'],['Обувница',outfits,'shoes'],
      ['Астер','10:00-20:00','florist'],['СтрижкаХит','09:00-20:00','hairdresser'],
      ['Wildberries','10:00-21:00','outpost'],['КорпусПро','Mo-Fr 09:00-17:00','office']
    ]],
    [0,'plus',0,47.73,[['АптекаПлюс','08:00-20:00','pharmacy']]],
    [0,'planet',0,50.09,[['Планета здоровья','24/7','pharmacy']]]
  ]],
  [13190,[[0,'barber',17,7.44,[['Ozon','09:00-21:00','outpost'],['Время бритья','09:00-21:00','hairdresser']]]]],
  [20026,[[0,'mail',2,3.187,[['Почта России',postalHours,'post_office'],['Wildberries',postalHours,'outpost']]]]],
  [5901,[[0,'notary',2,10.36,[['Нотариус','Mo-Th 09:00-16:00; Fr 09:00-14:00','office']]]]]
]

function pave(w,b,i,from,to,depth,v=0){
  const e=edge(b.p,i)
  courtApron(w,{p:[e.point(from,v),e.point(to,v),e.point(to,depth),e.point(from,depth)].flatMap(p=>[p.x,p.z]),material:'stone'})
}

export function arcade71(w,contains){
  if(!w.sites.vasilyeva71||w.sites.arcade71||w.buildings[19132]?.attached69?.parent!==13190||
    w.buildings[20026]?.attached69?.parent!==5901)return []
  const site=w.sites.arcade71={first:w.doors.length,earlier:[],doors:[],gates:{}},out=[]
  for(const [id,rows] of groups){
    const b=w.buildings[id]
    if(b.attached69)b.addr=w.buildings[b.attached69.parent].addr
    installRetail(w,b,rows,contains,out,'arcade71',{},[])
  }
  for(const d of site.doors)site.gates[d.arcade71.key]=d
  const p=w.buildings[19132],q=w.buildings[20026]
  if(p.arcade71){
    p.h=4.132
    pave(w,p,0,-.18,52.74,5.63)
    pave(w,p,0,9.74,35.81,9.83,5.63)
    pave(w,p,0,44.08,52.74,9.87,5.63)
  }
  if(q.arcade71){
    q.h=6.183
    q.levels=2
    pave(w,q,2,.365,5.515,6.374)
  }
  return out
}

function rail(w,s,a,b){
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)
  w.layers.fixed.insert({s:{a,b,dx:dx/len,dz:dz/len,len},r:.035,thinRail:s},a.x,a.z,b.x,b.z,5.08)
}

export function arcadeSteps71(w,steps){
  if(!w.sites.arcade71)return
  const {arcade,plus,planet,barber,mail,notary}=w.sites.arcade71.gates
  if(arcade){
    // The treads descend to the right of the doorway, parallel to the street.
    const {x,z,nx,nz}=arcade,shift=1.04,start=1.036,n=7
    const p={x:x+shift*nx,z:z+shift*nz,nx:nz,nz:-nx}
    steps(p,start,start+.299*n,.869,n*.156,n,arcade,false)
    const s=arcade.stairs
    Object.assign(s,{side:true,shift,entryDepth:0})
    steps({...p,nx:-nz,nz:nx},start,start,s.half,s.height,0,null,false)
    rail(w,s,s.at(s.half,-start),s.at(s.half,s.depth))
    rail(w,s,s.at(-s.half,-start),s.at(s.half,-start))
  }
  if(plus&&planet){
    // Separate doors under one canopy. Use the same treads and independent
    // lines of approach on either side of the middle of the landing.
    const {nx,nz}=plus
    steps({x:(plus.x+planet.x)/2,z:(plus.z+planet.z)/2,nx,nz},1.447,3.859,2.658,1.224,8,plus,false)
    const s=plus.stairs
    rail(w,s,s.at(-s.half,0),s.at(-s.half,s.depth))
    switchback(w,s,steps)
    plus.stairs.approach=-1.18
    for(const k of [-3.308,3.291]){
      const p=plus.stairs.at(k,3.721)
      w.layers.fixed.insert({...p,r:.28,top:3.74,arcade71:true},p.x,p.z,p.x,p.z,1.42)
    }
    planet.stairs={...plus.stairs,approach:1.18}
  }
  if(barber)steps(barber,1.271,3.357,1.352,1.073,7,barber)
  if(mail){
    steps(mail,1.239,2.758,2.085,.703,5,mail,false)
    const s=mail.stairs
    s.ramp={...s,count:0,depth:5.644,edge:-.668}
    for(const u of [-s.half,s.ramp.edge])rail(w,s,s.at(u,0),s.at(u,s.ramp.depth))
    s.approach=.245
  }
  if(notary)steps(notary,.942,2.008,1.087,.664,4,notary)
}

export function arcadeBays71(w){
  if(!w.sites.stroiteleyBays68||w.sites.arcadeBays71||w.buildings[13190]?.addr!=='улица Петрова, 25А'||w.buildings[5901]?.addr!=='улица Орая, 68')return []
  const site=w.sites.arcadeBays71={first:w.parking.length,count:0,areas:[],rows:[]},out=[]
  for(const [house,id,t,d,n] of [
    [13190,49509,14.22,-5.852,5],[13190,49509,13.787,5.772,4],
    [13190,49510,18.79,5.817,7],
    [5901,25074,42.85,5.784,3],[5901,25073,16.22,5.792,2]
  ]){
    const s=w.segments[id],side=Math.sign(d),yaw=Math.atan2(s.dz*side,s.dx*side)
    const at=(u,v)=>[s.a.x+s.dx*u-s.dz*v,s.a.z+s.dz*u+s.dx*v]
    const lo=t-n*1.42-.26,hi=t+n*1.42+.26,b=d+side*2.995
    const pad=courtApron(w,{p:[...at(lo-.41,side*1.952),...at(hi+.41,side*1.952),...at(hi,b),...at(lo,b)],
      material:'tar',kerbs:[1,3],access:false})
    out.push([-house,...at(t,d),yaw,n,true,'unmarked',.627])
    site.rows.push({house,id,t,d,n})
    site.areas.push(pad)
    site.count+=n
  }
  return out
}

// The switchback rises twice along the short end wall. All coordinates
// use the pharmacy doorway axis. Each strip feeds both mesh and floor.
export const pharmacyRamp=[
  [2.658,3.737,.015,3.822,1.224,1.224],
  [3.737,5.232,1.851,3.822,1.224,1.224],
  [3.737,5.232,1.851,-4.13,1.224,.612],
  [3.737,6.727,-5.875,-4.13,.612,.612],
  [5.232,6.727,-4.13,3.822,.612,0]
]
export const pharmacyRails=[
  [2.658,1.737,2.658,3.822,1.224,1.224],
  [2.658,3.822,5.232,3.822,1.224,1.224],
  [3.737,-5.875,6.727,-5.875,.612,.612],
  [3.737,-5.875,3.737,-4.13,.612,.612],
  [3.737,1.851,3.737,-4.13,1.224,.612],
  [5.232,1.851,5.232,-4.13,1.224,.612],
  [5.232,3.822,5.232,1.851,1.224,1.224],
  [6.727,-5.875,6.727,-4.13,.612,.612],
  [6.727,-4.13,6.727,3.822,.612,0]
]
function switchback(w,s,steps){
  for(const [a,b,v,end,high,low] of pharmacyRamp){
    const sign=Math.sign(end-v),q={...s.at((a+b)*.5,v),nx:s.nx*sign,nz:s.nz*sign}
    const depth=Math.abs(end-v)
    steps(q,high===low?depth:0,depth,(b-a)*.5,high===low?high:high-low,0,q,false)
    if(high!==low)q.stairs.base=low
  }
  for(const [a,b,c,d,high,low] of pharmacyRails){
    const p=s.at(a,b),q=s.at(c,d),len=Math.hypot(p.x-q.x,p.z-q.z)
    const guard={x:p.x,z:p.z,nx:(q.x-p.x)/len,nz:(q.z-p.z)/len,start:0,depth:len,
      elevated:true,height:high-low,level71:low}
    rail(w,guard,p,q)
  }
}

// The north wall faces the lane behind the post office.
export function orayaWood71(w){
  const b=w.buildings[6369]
  if(b?.addr!=='улица Орая, 70'||b.doors.length||!w.sites.arcade71)return
  b.orayaWood=true
  b.type='apartments'
  b.year=1983
  b.material='wood'
  b.roofShape='hipped'
  b.roofHeight=2.723
  placeNumberedPorch(w,b,1,11.793,1,null,2,'oraya71')
  w.sites.orayaWood71=b
}
