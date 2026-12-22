import {installRetail} from './retail47.js'

const main='Mo-Fr 10:00-19:00; Sa 10:00-18:00; Su 10:00-17:00'
const units=[
  [365,'chocolate',3,13.1,[['Три шоколада','09:00-20:00']]],
  [366,'left',0,28.03,[
    ['Сайт покупок','Mo-Fr 10:00-19:00; Sa 10:00-18:00'],
    ['Книга+',main,'books'],['Душечка-подушечка',main,'bed'],
    ['МебельЕР',main,'furniture'],['Стежок','Mo-Fr 10:00-18:00; Sa 10:00-17:00','haberdashery'],
    ['Индийская лавка','Mo-Fr 12:00-17:30; Sa 12:00-16:30','gift'],
    ['Салон копировальных услуг','Mo-Fr 10:00-13:30,14:30-18:30','copyshop'],
    ['Красотка','Mo-Fr 12:00-18:00; Sa 12:00-17:00; Su 12:00-16:00','clothes'],
    ['Ремонт часов','Mo-Fr 10:00-14:00; Sa 10:00-13:00','watchmaker'],
    ['Дэмиан',main,'gift'],['Салон обуви',main,'shoes']
  ]],
  [367,'right',0,56.28,[
    ['Колизей',main],['Дом книги',main,'books'],['Глянец',main,'cosmetics'],
    ['Европейский текстиль',main,'bed'],['Богемия',main,'houseware']
  ]]
]
const prior={365:[282.398,-592.783],366:[310.473,-603.475],367:[292.543,-631.531]}
const upper=['Ремонт часов','Дэмиан','Салон обуви']

export function coliseum62(w,contains){
  const out=[],door=w.doors[367],b=door?.b
  if(!w.sites?.century61||w.sites.coliseum62||b?.id!==717||b.addr!=='Комсомольская улица, 110')return out
  const q=w.sites.coliseum62={doors:[],earlier:[]}
  installRetail(w,b,units,contains,out,'coliseum62',prior,[[367,'Дом Книги','Колизей','department_store']])
  if(!b.coliseum62)return out
  for(const d of q.doors)for(const t of d.tenants)t.level=upper.includes(t.name)?2:1
  b.h=11.972
  const left=w.doors[366],tenant=door.tenants.find(t=>t.type==='department_store')
  // Both halls communicate. Retain the former pickup counter on its own
  // physical doorway and make the shared concourse accessible from there.
  left.retailEntry={door,tenant,p:left}
  left.otherBuildingExit=door
  door.otherBuildingExit=left
  left.exitLabel='К «Колизею»'
  door.exitLabel='К «Дому книги»'
  return out
}
export function coliseumSteps62(w,steps){
  for(const d of w.sites.coliseum62?.doors||[]){
    if(d.coliseum62.key==='chocolate')steps(d,.668,.96,1.22,.178,1,d,false)
    else steps(d,1.584,2.638,3.456,.509,3,d,false)
  }
}
// Legacy direct saves are handled by splitEntrance. An older indoor
// return needs the former lobby name as well as both old locations.
export function formerColiseumHall(w,data){
  const q=w.sites?.coliseum62,s=data.interior,lobby=s?.lobby
  if(!q||lobby?.type!=='department_store'||lobby.id!==367)return
  const valid=(o,p)=>o.id===p.id&&o.name===p.name&&o.type===p.type&&Math.hypot(o.x-p.x,o.z-p.z)<.004
  const hall=q.earlier.find(({old})=>valid(old,lobby)),unit=q.earlier.find(({old})=>valid(old,s))
  if(!hall||!unit||!(Math.hypot(lobby.x-data.location.x,lobby.z-data.location.z)<12))return
  const {d,t}=hall
  if(unit.d.b!==d.b||unit.t===t||!unit.d.tenants.includes(unit.t))return
  const yaw=Math.atan2(-d.nx,d.nz)
  return {...data,view:yaw,location:{x:d.x+d.nx*1.12,z:d.z+d.nz*1.12,yaw},
    interior:{...s,id:unit.d.id,x:unit.d.x,z:unit.d.z,name:unit.t.name,type:unit.t.type,
      lobby:{...lobby,x:d.x,z:d.z,id:d.id,name:t.name,relocated:true}}}
}
