import {movePoint} from './branches.js'
import {installRetail} from './retail47.js'
import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'

const earlier={52:[75.697,-1372.088],1938:[298.662,-1448.263],1651:[304.901,-1385.695]}
const reuse=[[1938,'ProTelo','Студия Дарьи Гулиной','massage','beauty']]
const grocer='08:00-22:00'
const fronts=[
  [13555,'улица Орая, 66',[
    [1651,'heat',1,21.13,[['Тепло 112','08:00-23:00'],['ГазТеплоСтрой','Mo-Fr 08:00-12:00,13:00-17:00','company']]],
    [0,'alarm',1,44.78,[['Станнум','Mo-Fr 08:30-12:30,13:30-17:30','office']]],
    [0,'pool',1,3.54,[['Акулёнок','09:00-21:00','infant_swimming']]]
  ]],
  [23225,'улица Орая, 64',[
    [1938,'gulina',3,22.657,[['Студия Дарьи Гулиной','Mo-Fr 09:00-20:00']]],
    [0,'style',3,33.546,[['Anna Kocheva Style','09:00-19:00','hairdresser']]]
  ]],
  [85,'Пролетарская улица, 34',[
    [52,'magnit',0,6.176,[['Магнит',grocer],['Союз Vape',grocer,'tobacco']]],
    [0,'semol',6,14.493,[['Семол','08:00-19:00'],['Табак и чай',null,'tobacco']]],
    [0,'dairy',7,7.579,[['Шокта','Mo-Fr 09:00-19:00; Sa-Su 09:00-17:00','dairy']]]
  ]]
]

function pave(w,b,i,l,r,depth){
  const e=edge(b.p,i)
  return courtApron(w,{p:[e.point(l),e.point(r),e.point(r,depth),e.point(l,depth)].flatMap(p=>[p.x,p.z]),material:'stone',access:false})
}
export function oraya74(w,contains){
  if(w.sites.oraya74||!w.sites.arcade71||w.buildings[13555]?.suburbHome!=='oraya58'||
    !w.doors[52]?.tenants.some(q=>q.name==='Семол'))return []
  const site=w.sites.oraya74={first:w.doors.length,earlier:[],doors:[],gates:{},paving:[]},out=[]
  for(const [id,address,units] of fronts){
    const b=w.buildings[id]
    if(b?.addr===address)installRetail(w,b,units,contains,out,'oraya74',earlier,reuse)
  }
  for(const d of site.doors)site.gates[d.oraya74.key]=d
  // The door markers, address book and goods coordinates move together.
  for(const {d,t} of site.earlier){
    const x=d.x-d.nx*2.83,z=d.z-d.nz*2.83
    if(contains(x,z,d.b))movePoint(w.layers.pois,t,{x,z,savedTill:t.savedTill??[t.x,t.z,t.name].join('|')})
  }
  const {magnit,style,heat}=site.gates
  if(magnit){
    const b=magnit.b
    Object.assign(b,{type:'retail',levels:1,h:4.255})
    site.paving.push(pave(w,b,0,.151,11.081,5.972),pave(w,b,7,.053,11.922,3.654),
      pave(w,b,6,9.282,20.697,4.138),pave(w,b,1,.135,26.898,3.891))
  }
  if(heat)site.paving.push(pave(w,heat.b,1,.612,65.852,2.053))
  if(style)site.paving.push(pave(w,style.b,3,13.653,56.293,2.18))
  return out
}

export function flights74(w,steps){
  const gates=w.sites.oraya74?.gates
  if(!gates)return
  const {semol,style,gulina,pool}=gates
  if(semol)steps(semol,1.186,2.386,1.394,.448,3,semol,true)
  if(gulina)steps(gulina,.848,1.37,1.648,.153,1,gulina,false)
  if(style)steps(style,.842,1.568,1.81,.16,1,style,false)
  if(pool)steps(pool,.953,1.659,1.455,.192,2,pool,false)
}

// The entrance side faces the short service lane. Three gaps in the
// parking edge connect the apartment stairs to the play area.
export function orayaBays74(w){
  const s=w.segments[41384],out=[]
  if(!w.sites.orayaLots58||!s||w.sites.orayaBays74||s.a.x!==250.1||s.a.z!==-1385)return out
  const site=w.sites.orayaBays74={first:w.parking.length,count:0,areas:[]}
  const angle=Math.atan2(s.dz,s.dx)
  const at=(u,v)=>[s.a.x+u*s.dx-v*s.dz,s.a.z+u*s.dz+v*s.dx]
  function pave(a,b,v,z,material='stone',kerbs){
    const p=[at(a,v),at(b,v),at(b,z),at(a,z)].flat()
    site.areas.push(courtApron(w,{p,material,kerbs,access:false}))
  }
  pave(10.994,79.052,-3.962,-2.015)
  for(const [u,n] of [[17.878,3],[35.456,5],[55.366,5],[72.402,3]]){
    const [x,z]=at(u,5.55)
    out.push([-13555,x,z,angle,n,true,'unmarked',.72])
    site.count+=n
    const l=1.42*n+.173
    pave(u-l,u+l,1.825,8.489,'tar',[1,3])
  }
  for(const a of [25.32,45.696,65.078])pave(a-.925,a+.925,1.874,10.306)
  pave(13.404,76.866,8.51,10.365,'stone',[[2,0,9.21],[2,12.832,29.551],[2,32.918,48.617],[2,53.637,63.345]])
  return out
}
