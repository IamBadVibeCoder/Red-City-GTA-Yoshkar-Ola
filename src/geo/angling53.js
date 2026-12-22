import {listedBranches,movePoint} from './branches.js'
import {installRetail} from './retail47.js'

const former={928:[5109.472,-1974.963],1316:[-1141.534,-585.622]}
const renamed=[[1316,'Семейный чемодан','Рыбалка-отдых-туризм','travel_agent','fishing']]
const rows=[
  [785,402,'vetluga',0,3.943,[['Ветлуга','09:00-19:00']]],
  [5972,928,'sudachok',3,8.44,[['Судачок','Mo-Fr 09:00-18:00; Sa 10:00-16:00; Su 10:00-14:00']]],
  [10498,1316,'tour',6,15.93,[['Рыбалка-отдых-туризм','08:00-19:00']]],
  [29901,2221,'may',2,50.544,[['Рыболов','Mo-Fr 09:00-18:00; Sa 09:00-15:00','fishing']]]
]
const mall='Ленинский проспект, 6'

// The former terminal still has a public exhibition at its other door.
// A notice in the old window directs visitors to the new shopping arcade.
// Keep both the POI index and the original till when changing buildings.
function relocate(w,q){
  const oldDoor=w.doors[303],main=w.doors[306],d=w.doors[2026]
  const t=oldDoor?.tenants.find(t=>t.name==='Всё для рыбалки'&&t.type==='fishing')
  const formerHall=main?.tenants.find(v=>v.name==='Старый Автовокзал')
  if(!t||!formerHall||oldDoor.b!==main.b||d.b.addr!==mall)return
  const old={id:oldDoor.id,x:oldDoor.x,z:oldDoor.z,name:t.name,type:t.type}
  oldDoor.tenants.splice(oldDoor.tenants.indexOf(t),1,formerHall)
  main.alternate=oldDoor.id
  oldDoor.exitLabel='К старым кассам'
  main.exitLabel='К боковому выходу'
  oldDoor.relocation53=true
  t.savedTill=[t.x,t.z,t.name].join('|')
  movePoint(w.layers.pois,t,{x:2473.886,z:973.017,building:d.b.id,addr:mall,level:2,
    name:'Все для рыбалки',angling53:'fresh',branchHours:'Mo-Th,Sa 09:00-18:00; Fr 09:00-19:00; Su 09:00-17:00'})
  q.earlier.push({old,d,t})
  d.tenants.push(t)
}

export function anglingShops53(w,contains){
  if(!w.sites.kitchen52||w.sites.angling53||w.doors[2026]?.b?.addr!==mall)return []
  const q=w.sites.angling53={doors:[],earlier:[]}
  const out=[]
  for(const [bid,id,key,i,u,units] of rows){
    const b=w.buildings[bid]
    if(w.doors[id]?.b!==b||!b)continue
    installRetail(w,b,[[id,key,i,u,units]],contains,out,'angling53',former,renamed)
    const t=w.doors[id].tenants.find(t=>t.angling53===key)
    if(!t)continue
    // Each of these shops is on the long adjoining wing, whose OSM
    // house number differs from the one used for deliveries and search.
    if(key==='may')b.otherAddress=t.addr='Первомайская улица, 102'
    if(key==='tour')b.otherAddress=t.addr='Ленинский проспект, 68'
  }
  const shop=w.doors[205]?.tenants.find(t=>t.type==='fishing'&&t.name==='Рыболов')
  if(shop)shop.angling53='peledysh'
  const [hall]=listedBranches(w,contains,[['O`fresh','mall','angling53',[[28932,mall,2026]]]])
  if(hall){
    Object.assign(hall,{branchHours:'08:00-21:00',fresh53:true})
    out.push(hall)
    relocate(w,q)
    const up=new Set(['Еду в тур','ХозмагиЯ','М. Стиль'])
    for(const t of w.doors[2026].tenants)if(up.has(t.name))t.level=2
  }
  return out
}

export function anglingSteps53(world,steps){
  for(const d of world.sites.angling53?.doors||[]){
    const k=d.angling53.key
    if(k==='may')steps(d,1.04,2.822,1.574,.889,6,d,false)
    if(k==='vetluga')steps(d,.911,1.54,1.164,.266,2,d,false)
    if(k==='tour')steps(d,.757,1.091,.812,.126,1,d,false)
  }
}
