import {edge} from './blocks.js'
import {commonJunction} from './chavayn.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {movePoint} from './branches.js'
import {installWings} from './wings46.js'
import {courtApron} from './court-aprons.js'

const pairs=points=>points.flatMap(({x,z})=>[x,z])

// 125 Eshpaya and 34 Kremlyovskaya are joined by four upper storeys.
// OSM split the passage into two pieces and turned the eastern half into
// a solid building. Keep both building IDs and join their soffits.
export function eshpayaPass(data){
  const west=data.buildings?.[29713],east=data.buildings?.[29714]
  if(west?.p?.[0]!==-337.8||east?.p?.[0]!==-328.6||west.spans?.[0]?.base!==3.8||
      east.parts?.[0]?.base!==6.2||east.doors?.length||data.roads?.[11712]?.p?.[0]!==-335.4)return
  const p=east.parts[0].p
  east.spans=[{p:p.slice(),base:3.8,h:16.1}]
  east.eshpayaBridge=true
  // Reuse every node on the central line, including the two junctions
  // with footways, so that saved routes continue to follow the same links.
  commonJunction(data,[1692,13242,16951],-320.3,-802.3,-317.26,-801.23)
  commonJunction(data,[13242,12869],-330.9,-772.2,-327.84,-771.13)
  commonJunction(data,[11712,13242],-334.3,-762.5,-331.74,-761.6)
  commonJunction(data,[11711,11712],-335.4,-759.5,-332.86,-758.6)
  commonJunction(data,[4901,11711],-338.8,-750.1,-336.3,-749.22)
}

// Extend the existing access to the completed courtyard. Its eastern
// end joins the lane and parking aisle on one node, just behind No. 57.
export function chekhovaLane(w,vertex){
  const prior=w.segments[9446],b=w.buildings[30825]
  if(!w.sites.south48||prior?.b.x!==-93.9||prior.b.z!==-1115.9||
      b?.addr!=='улица Чехова, 57'||b.p[0]!==-101||w.sites.chekhovaLane)return
  // The spur opposite the end of building 3 is visible on the
  // overhead image, along with four vehicles on the eastern side.
  const west=edge(w.buildings[29712].p,3).point(-14.97,-19.43)
  const start=w.segments[9451].a,end=vertex(west.x,west.z)
  const spur={...prior.r,unmarked:true,p:pairs([start,end])}
  const length=Math.hypot(west.x-start.x,west.z-start.z)
  const access={id:w.segments.length,r:spur,a:start,b:end,len:length,freight:0,
    dx:(west.x-start.x)/length,dz:(west.z-start.z)/length}
  w.roads.push(spur)
  w.segments.push(access)
  start.links.push(access)
  end.links.push(access)
  w.layers.segments.insert(access,start.x,start.z,end.x,end.z,spur.width*.5)
  w.sites.chekhovaSpur=access
  const back=edge(b.p,3)
  const span=[back.point(59.45,9.81),back.point(51,10.42),back.point(1.4,10.42)]
  let a=prior.b
  const r={...prior.r,unmarked:true,p:pairs([a,...span])}
  w.roads.push(r)
  w.sites.chekhovaLane=span.map(({x,z})=>{
    const b=vertex(x,z),len=Math.hypot(b.x-a.x,b.z-a.z)
    const s={id:w.segments.length,r,a,b,len,freight:0,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    w.segments.push(s)
    a.links.push(s)
    b.links.push(s)
    w.layers.segments.insert(s,a.x,a.z,b.x,b.z,r.width*.5)
    a=b
    return s
  })
}

export const chekhovaProfiles=[
  [29712,'улица Чехова, 55',9,2,[[3,11.93,6988],[3,31.29,6989],[3,48.38,6990]]],
  [30825,'улица Чехова, 57',8,3,[[3,20.4,null],[3,40.47,null]]],
  [5837,'Первомайский переулок, 5',5,2,[[0,1.66,null],[0,15.29,5386],[0,30.45,null],[0,41.1,5387]]],
  [29713,'улица Якова Эшпая, 125',5,2,[[5,5.52,6991],[6,16.42,6992]]]
]

// The older construction outlines also include the setbacks. Keep the
// street plane fixed and measure the built depth to the stair entrances.
// Both new rectangles fit exactly the same padded 128 m cells as before.
function terrace(w,box){
  const a=w.buildings[29712],b=w.buildings[30825]
  const front=edge(a.p,1),p=pairs([front.point(1.6,-15.97),front.point(1.6),front.point(63.95),front.point(63.95,-15.97)])
  Object.assign(a,{p,...box(p),structure:'brick',year:2024,roofShape:'flat',chekhova:55})
  const street=edge(b.p,1),width=street.length
  const outline=(start,end)=>pairs([street.point(0,-end),street.point(0,-start),street.point(width,-start),street.point(width,-end)])
  const q=outline(0,22.735)
  Object.assign(b,{p:q,...box(q),structure:'brick',year:2026,roofShape:'flat',chekhova:57})
  return [
    {h:24.8,p:outline(0,18.43)},
    {h:4.08,p:outline(18.43,22.735)}
  ]
}
export function chekhova60(w,box){
  if(!w.sites.academy59||!w.sites.chekhovaLane||w.sites.chekhova60||
      w.buildings[29712]?.p[0]!==22.9||!w.buildings[29714]?.eshpayaBridge||
      w.doors[102]?.b.id!==136||w.doors[2466]?.b.id!==30825)return
  const first=w.doors.length,b=w.buildings[30825]
  const parts=terrace(w,box)
  indexNumberedHomes(w,{first,profiles:chekhovaProfiles},'chekhova60')
  const shell={...b,parts}
  if(installWings(shell,box,[30825,25.4,b.p[0],b.p[1],[
    [24.8,[],[0,1,2,-2]],[4.08,[],[0,-1,2,3]]
  ]]))Object.assign(b,{volumes:shell.volumes,wingHeights:shell.wingHeights})
  w.buildings[5837].chekhova='lane'
  w.buildings[29713].chekhova='arch'
  Object.assign(w.buildings[29714],{openShelter:true,structure:'brick',year:1969})
  const dorm=w.doors[102],face=edge(dorm.b.p,0)
  dorm.b.chekhova='dorm'
  movePoint(w.layers.doors,dorm,{...face.point(40.95),nx:face.nx,nz:face.nz})
  const site=w.sites.chekhova60={first,count:w.doors.length-first,dorm,aprons:[]}
  const wall=edge(b.p,3)
  for(const d of b.doors)if(d.porch){
    d.measuredWalk={depth:.956,road:w.sites.chekhovaLane[2],path:[wall.point(d.porch.u,.956),wall.point(d.porch.u,7.4)]}
  }
  yard(w,site)
}

export function chekhovaSteps(w,steps){
  const d=w.sites.chekhova60?.dorm
  if(d)steps(d,1.167,1.928,1.59,.404,3,d,false)
}

function yard(w,site){
  function pad(id,i,x,z,u,v,material='tar',kerbs=[]){
    const e=edge(w.buildings[id].p,i)
    const p=pairs([e.point(x,z),e.point(u,z),e.point(u,v),e.point(x,v)])
    site.aprons.push(courtApron(w,{p,material,kerbs}))
  }
  pad(30825,3,0,-.045,56.63,3.456,'stone')
  pad(30825,3,-7.2,3.456,61.59,10.36,'tar',[[2,0,50.2]])
  pad(30825,3,-7.2,10.36,5.6,15.48,'tar',[1,2,3])
  pad(30825,3,56.63,-3.32,65,3.456)
  // The short pull-in facing the commercial ground floor is on an
  // arterial street. Leave it empty for the player.
  pad(30825,1,34.07,9.87,54.29,13.43,'tar',[0,1,3])
  pad(30825,1,34.36,4.96,36.85,9.87,'stone',[1,3])
  pad(30825,1,-1.23,-.074,57.94,4.96,'stone')
  pad(29712,1,-.38,-.04,62.76,3.59,'stone')
  pad(29712,3,0,-.04,62.35,3.352,'stone')
  for(const [u]of [[11.93],[31.29],[48.38]])pad(29712,3,u-1.046,3.352,u+1.046,8.71,'stone',[1,3])
  pad(136,0,38.2,0,43.32,8.51,'stone',[1,3])
}

export function chekhovaLots(w){
  if(!w.sites.chekhovaSpur)return []
  const site=w.sites.chekhovaLots={aprons:[]}

  site.parking=w.parking.length
  const rows=[]
  for(const [s,t,d,n] of [[w.sites.chekhovaSpur,13.016,5.93,4],[w.segments[9445],52.2,-5.78,3]]){
    const at=(u,v)=>({x:s.a.x+s.dx*u-s.dz*v,z:s.a.z+s.dz*u+s.dx*v})
    const q=at(t,d),r=n*1.42+.37
    rows.push([-29712,q.x,q.z,Math.atan2(s.dz,s.dx)+(d>0?0:Math.PI),n,true,'unmarked',.72])
    const a=2.15*Math.sign(d),b=d+3.46*Math.sign(d)
    const p=pairs([at(t-r,a),at(t+r,a),at(t+r,b),at(t-r,b)])
    site.aprons.push(courtApron(w,{p,kerbs:[1,2,3],material:'tar',access:false}))
  }
  site.spots=rows.reduce((n,x)=>n+x[4],0)
  return rows
}
