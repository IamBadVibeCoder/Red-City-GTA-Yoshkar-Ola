import {edge} from './blocks.js'
import {installRetail} from './retail47.js'
import {lay} from './walk.js'
import {courtApron} from './court-aprons.js'
import {localFrame,clearanceTools,awning} from './civic-square.js'

const previous={1494:[-3698.947,-384.852],1495:[-3708.97,-377.318]}
const renamed=[[1494,'Центральный','Виноград','convenience','convenience']]

const stores=[
  [1494,'grocery',1,5.726,[['Виноград','24/7']]],
  [1495,'pickup',2,8.398,[['Ozon','09:00-21:00']]],
  [0,'beauty',1,1.049,[['Адамит','09:00-19:00','beauty']]],
  [0,'parts',1,16.591,[['Автолидер — Йошкар-Ола','Mo-Fr 09:00-19:00; Sa 09:00-17:00','car_parts']]]
]
const wing=[
  [0,'medical',5,32.401,[
    ['МедПрокат 12','08:00-20:00','medical_supply'],
    ['Территория комфорта','Mo-Fr 09:00-18:00','office']
  ]],
  [0,'pets',4,7.5,[
    ['Корм12','Mo 10:00-19:00; Tu-Fr 09:00-18:00','pet'],
    ['Марибель','Mo-Fr 09:00-20:00; Sa,Su 09:00-17:00','childcare'],
    ['Голос Ок','Mo-Fr 15:00-20:00; Sa 12:00-15:00','music_school'],
    ['Студия Елены Курсовой','09:00-21:00','beauty']
  ]]
]

function shopDoor(w,b,i,u){
  const e=edge(b.p,i)
  if(u<.921||u>e.length-.921)return
  const d={id:w.doors.length,...e.point(u),nx:e.nx,nz:e.nz,b,estimated:true,tenants:[]}
  for(const v of [.621,1.044,1.742,2.104]){
    const p=e.point(u,v)
    if(w.blocked(p.x,p.z,.418))return
  }
  if(lay(w,d))return d
}

export function vasilyeva72(w,contains){
  const out=[],old=w.sites.vasilyeva71
  if(!old||w.sites.vasilyeva72||old.home.id!==12786||old.wing.id!==12787)return out
  const site=w.sites.vasilyeva72={first:w.doors.length,doors:[],earlier:[]}
  installRetail(w,old.home,stores,contains,out,'vasilyeva72',previous,renamed,shopDoor)
  installRetail(w,old.wing,wing,contains,out,'vasilyeva72',{},[],shopDoor)
  if(site.doors.length<4)return out
  const side=edge(old.home.p,1),rear=edge(old.home.p,2)
  const {post,barrier,reserve}=clearanceTools(w)
  const frame=localFrame(side.x,side.z,side.angle)
  const well=localFrame(rear.x,rear.z,rear.angle)
  const {at}=frame
  function pave(f,points){
    courtApron(w,{p:points.flatMap(([u,d])=>{
      const p=f.at(u,d)
      return [p.x,p.z]
    }),material:'tar'})
  }
  // An unbroken roof runs above the two opposed flights. Short retail
  // columns stand outside the rails and leave the middle approach open.
  for(const u of [3.786,9.269,13.053,17.822])post(at(u,2.866),.178,3.717)
  awning(w,frame,.022,18.14,0,3.117,3.591,3.809)
  reserve(at(.06,1.807),at(18.14,1.807),4.09)
  pave(frame,[[.012,.013],[18.166,.013],[18.166,4.383],[.012,4.383]])
  pave(frame,[[8.507,4.188],[13.213,4.188],[13.213,15.683],[8.507,15.683]])
  // Keep the pickup point accessible from the corner via the covered
  // walk. The door faces along the passage, with a short turn at its end.
  const ozon=site.doors[1],q=well.at
  awning(w,well,-.169,9.426,0,2.821,2.608,2.713)
  for(const u of [.119,3.847,7.985,9.319])post(q(u,2.678),.044,2.669)
  barrier(q(.118,2.678),q(9.319,2.678),.05,1.064)
  barrier(q(9.319,2.678),q(9.319,.046),.05,2.656)
  reserve(q(-.17,1.15),q(9.318,1.15),2.884)
  pave(well,[[-4.34,.014],[9.413,.014],[9.413,2.779],[.083,2.779],[-.34,3.618],[-4.34,3.619]])
  ozon.measuredWalk={depth:1.101,road:w.segments[81719],
    path:[q(8.398,1.101),q(7.561,1.101),q(-1.793,1.101),q(-1.793,2.781)]}
  if(site.doors.length===6){
    const med=edge(old.wing.p,5),pets=edge(old.wing.p,4)
    const m=localFrame(med.x,med.z,med.angle),n=localFrame(pets.x,pets.z,pets.angle)
    awning(w,m,30.523,35.998,0,2.38,2.792,3.519)
    for(const u of [31.107,35.415])post(m.at(u,2.147),.104,2.892)
    for(const u of [6.219,8.781])post(n.at(u,.545),.063,2.975)
    awning(w,n,6.097,8.903,0,1.077,2.84,3.487)
    reserve(m.at(29.59,1.448),m.at(37.32,1.448),3.494)
    reserve(n.at(5.77,.619),n.at(9.23,.619),1.406)
    // The path through the low wings doubles as the asphalted inner yard.
    pave(m,[[16.52,.012],[46.74,.012],[46.61,18.75],[28.407,18.78],[28.407,12.31],[16.52,12.31]])
    pave(n,[[.146,.053],[12.988,.053],[12.988,2.211],[.146,2.211]])
  }
  return out
}

export function vasilyevaSteps72(w,steps){
  const site=w.sites.vasilyeva72
  if(!site||site.doors.length<4)return
  const e=edge(site.doors[0].b.p,1)
  for(const [index,dir]of [[0,1],[3,-1]]){
    const d=site.doors[index],u=d.vasilyeva72.u
    const origin={...e.point(u-.826*dir,1.369),nx:e.nz*dir,nz:-e.nx*dir}
    steps(origin,1.741,3.543,1.352,1.015,7,d,false)
    const s=d.stairs
    s.side=dir
    s.porch=d
    s.entryDepth=.826
    const a=s.at(-dir*s.half,0),b=s.at(-dir*s.half,s.depth)
    const rail={a,b,dx:s.nx,dz:s.nz,len:s.depth}
    w.layers.fixed.insert({s:rail,r:.043,thinRail:s},a.x,a.z,b.x,b.z,5.08)
    const road=w.segments[18043]
    const path=[s.at(0,.826),s.at(0,s.start),s.at(0,s.depth+.239),
      e.point(u+dir*4.751,1.369),e.point(u+dir*4.751,4.519)]
    const t=dir===1?10.193:11.978
    path.push(e.point(t,8.943),e.point(t,15.139))
    d.measuredWalk={depth:1.369,road,path}
  }
}
