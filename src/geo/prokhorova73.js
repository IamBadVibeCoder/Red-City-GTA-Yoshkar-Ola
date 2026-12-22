import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {installRetail} from './retail47.js'
import {courtApron} from './court-aprons.js'
import {localFrame,awning} from './civic-square.js'

function rect(e,a,b,start,end){
  return [e.point(a,end),e.point(b,end),e.point(b,start),e.point(a,start)].flatMap(p=>[p.x,p.z])
}

// The college uses a low entrance hall in front of the classroom block.
// Its two dark leaves open onto one broad landing and share reception.
function college(w,site){
  const d=w.doors[564],b=w.buildings[19554]
  const t=d.tenants.find(t=>t.type==='college')
  const e=edge(b.p,4),i=4,u=5.874
  site.earlier.push({old:{id:d.id,name:t.name,type:t.type,x:d.x,z:d.z},d,t})
  t.savedTill=[t.x,t.z,t.name].join('|')
  t.branchHours='Mo-Fr 08:00-17:00'
  d.b.doors.splice(d.b.doors.indexOf(d),1)
  b.doors.push(d)
  b.addr=d.b.addr
  b.h=4.273
  b.type='college'
  b.prokhorova73=true
  movePoint(w.layers.doors,d,{...e.point(u),b,nx:e.nx,nz:e.nz,estimated:true})
  // The unnumbered OSM main marker describes this same entrance.
  b.porches=b.porches.filter(p=>p.type!=='main'||Math.hypot(p.x-d.x,p.z-d.z)>1.2)
  movePoint(w.layers.pois,t,{building:b.id,...e.point(u,-2.671)})
  site.gates.college=d
  site.doors.push(d)
  d.prokhorova73={i,u,key:'college'}
  courtApron(w,{p:rect(e,.004,9.43,-.017,12.042),material:'tar'})
  awning(w,localFrame(e.x,e.z,e.angle),.002,8.877,0,2.489,3.319,4.291)
}

function pawn(w,site,box,contains,out){
  // The omitted corner lies between the existing shop wall and the footway.
  const e=edge(w.buildings[19555].p,6)
  const p=rect(e,e.length+.012,e.length+3.755,-5.606,.002)
  const b={id:w.buildings.length,p,...box(p),h:3.654,type:'retail',levels:1,doors:[],porches:[],
    estimated:true,addr:'улица Прохорова, 31А',roofShape:'flat',rifor73:true}
  w.buildings.push(b)
  w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
  installRetail(w,b,[[0,'pawn',0,1.872,[['Ломбард Рифор','09:00-20:00','pawnbroker']]]],contains,out,'prokhorova73',{},[])
  const d=b.doors[0]
  if(!d)return
  site.gates.pawn=d
  const side=edge(p,0)
  const f=localFrame(side.x,side.z,side.angle)
  awning(w,f,.417,3.863,.002,1.534,2.756,3.584)
  courtApron(w,{p:rect(side,-.041,4.699,-.03,4.739),material:'tar'})
}
export function prokhorova73(w,contains,box){
  const out=[]
  if(!w.sites.prokhorova72||w.sites.prokhorova73||!w.buildings[19554]?.college72||
    w.doors[564]?.b.id!==1151||!w.doors[564].tenants.some(t=>t.type==='college'))return out
  const site=w.sites.prokhorova73={first:w.doors.length,earlier:[],doors:[],gates:{}}
  college(w,site)
  pawn(w,site,box,contains,out)
  return out
}
export function prokhorovaSteps73(w,steps){
  const site=w.sites.prokhorova73
  if(!site)return
  const {college,pawn}=site.gates
  const c=edge(college.b.p,4)
  const mid={...c.point(4.996),nx:c.nx,nz:c.nz}
  steps(mid,2.479,4.749,3.125,1.015,7,college,false)
  college.stairs.approach=college.prokhorova73.u-4.996
  const ramp={...c.point(1.026),nx:c.nx,nz:c.nz}
  const at=steps(ramp,2.479,9.992,.845,1.015,0,ramp,false)
  college.prokhorova73.ramp=ramp.stairs
  for(const u of [-.845,.845]){
    const a=at(u,2.479),b=at(u,9.992),s={a,b,dx:c.nx,dz:c.nz,len:7.513}
    w.layers.fixed.insert({s,r:.044,thinRail:ramp.stairs},a.x,a.z,b.x,b.z,5.08)
  }
  if(pawn)steps(pawn,1.241,2.174,1.158,.445,3,pawn)
}
