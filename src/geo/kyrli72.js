import {edge} from './blocks.js'
import {installRetail} from './retail47.js'
import {movePoint} from './branches.js'
import {lay} from './walk.js'
import {courtApron} from './court-aprons.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'

// A low continuous retail wing faces the boulevard. Separate, shallow
// entrances down to the studios project from the opposite courtyard wall.
const address='улица Йывана Кырли, '
const prior={514:[-3234.247,-671.043],515:[-3269.393,-668.326],7517:[-3274.871,-681.58]}
const street=[
  [514,'five',12,32.815,[['Пятёрочка','08:00-22:00'],['5Post','08:00-22:00','outpost'],['Автомат с игрушками','08:00-22:00','toys']]],
  [7517,'ples',12,35.555,[['Плёс','08:00-20:00']]],
  [515,'studio',2,1.27,[
    ['Browco'],['Студия лазерной эпиляции','08:00-21:00','beauty'],
    ['Студия депиляции','Mo,We-Su 10:00-19:00','beauty'],['Кабинет косметолога',null,'beauty']]],
  [0,'east',6,1.34,[
    ['Ирамед','Mo-Fr 09:00-17:00','massage'],
    ['Мира Таха, студия массажа','Mo-Fr 08:00-20:00; Sa-Su 14:00-18:00','massage'],
    ['Студия по наращиванию ресниц','11:00-20:30','beauty'],['AS',null,'massage'],
    ['Кабинет красоты','09:00-21:00','massage'],['Кабинет оформления бровей',null,'beauty'],
    ['Ногтевая студия','09:00-21:00','beauty'],['Студия маникюра и педикюра','Mo-Tu,Th-Sa 10:00-19:00','beauty'],
    ['Ты королева',null,'beauty'],['Студия косметолога и массажиста','08:00-21:00','massage']]],
  [0,'drug',12,8.555,[['Здравсити','08:00-20:00','pharmacy']]],
  [0,'beer',12,66.695,[['Пивторг','11:00-22:00','alcohol']]]
]
const coords=a=>a.flatMap(({x,z})=>[x,z])

export function kyrliOutline72(p){
  const back=edge(p,0),front=edge(p,2)
  const a=back.point,b=front.point,end=front.length-1.11
  return coords([a(0),a(4.31),a(4.31,1.842),a(6.85,1.842),a(6.85),
    a(71.21),a(71.21,4.914),a(73.89,4.914),a(73.89),a(back.length),
    b(0),b(1.125),b(1.125,7.872),b(end,7.872),b(end),b(front.length)])
}

function shopDoor(w,b,i,u){
  const e=edge(b.p,i)
  if(u<1||e.length-u<1)return
  const d={id:w.doors.length,...e.point(u),nx:e.nx,nz:e.nz,b,tenants:[],estimated:true}
  return lay(w,d)?d:null
}

function resize(w,b,box,p){
  // The north face is outside the previous bounding box. Keep each bin
  // unique even where both outlines already intersected the same cell.
  const layer=w.layers.buildings
  for(const bin of layer.bins.values()){
    const k=bin.indexOf(b)
    if(k>=0)bin.splice(k,1)
  }
  Object.assign(b,{p},box(p))
  layer.insert(b,b.left,b.top,b.right,b.bottom,5)
}

function apron(w,site,e,a,c,b,d,material='stone'){
  const p=coords([e.point(a,c),e.point(b,c),e.point(b,d),e.point(a,d)])
  site.aprons.push(courtApron(w,{p,material,access:false}))
}

function pin(w,d,offset){
  for(const t of d.tenants){
    t.savedTill??=[t.x,t.z,t.name].join('|')
    movePoint(w.layers.pois,t,{x:d.x-d.nx*offset,z:d.z-d.nz*offset,building:d.b.id,addr:d.b.addr})
  }
}

function home(w,site,box,contains,out){
  const b=w.buildings[970],old=b?.p
  if(b?.addr!==address+'28'||old.length!==8||b.porches?.length!==3||
    ![4360,4361,4362].every(id=>w.doors[id]?.b===b&&w.doors[id].porch?.estimated))return
  const p=kyrliOutline72(old)
  resize(w,b,box,p)
  installRetail(w,b,street,contains,out,'kyrli72',prior,[],shopDoor)
  if(!b.kyrli72){resize(w,b,box,old);return}
  site.home=b
  for(const [j,key]of [4360,4361,null,4362].entries()){
    const u=[12.46,32.34,47.26,67.14][j]-6.85
    site.stairs.push(key??w.doors.length)
    placeNumberedPorch(w,b,4,u,j+1,key,0,'kyrli72')
  }
  b.porches.sort((a,b)=>a.stairNo-b.stairNo)
  for(const id of [514,7517,515])pin(w,w.doors[id],id===515?1.04:2.08)
  for(const t of w.doors[514].tenants.slice(1))t.hallStand=true
  const beer=site.doors.find(d=>d.kyrli72.key==='beer')
  beer.tenants[0].draft62='tap'
  const volume=(p,h,levels,doors,porches=[])=>({...b,p,h,levels,doors,porches,...box(p),
    parts:undefined,roofShape:'flat',roofHeight:0})
  b.volumes=[volume(old,b.h,b.levels,b.doors.filter(d=>d.porch),b.porches)]
  for(const [i,h]of [[1,2.926],[5,2.962],[11,4.039]]){
    const doors=b.doors.filter(d=>d.kyrli72?.i===i+1)
    b.volumes.push(volume(p.slice(2*i,2*i+8),h,1,doors))
  }
  b.wingHeights=2.926
  const e=edge(p,12)
  apron(w,site,e,-.956,0,e.length+.956,5.956)
  const rear=edge(old,0)
  apron(w,site,rear,.096,.06,rear.length-.096,7.991,'tar')
  for(const u of [12.46,32.34,47.26,67.14])apron(w,site,rear,u-1.115,7.991,u+1.115,10.312,'tar')
}

// The listed point is over the sidewalk beside the bus stop. Retain the
// east-facing corner entrance, shortening the footprint to keep the public
// walk between the kiosk and the boarding pad.
function flower(w,site,box){
  const host=w.buildings[10532],d=w.doors[1374],old=d?.b,t=d?.tenants?.[0]
  if(host?.addr!==address+'23'||old?.id!==10782||t?.name!=='Семицветик'||
    t.type!=='florist'||Math.hypot(d.x+3464.636,d.z+836.541)>.004)return
  const p=edge(host.p,0).point
  const outline=coords([p(7.74,35.81),p(7.74,30.224),p(2.222,30.224),p(2.222,35.81)])
  const b={id:w.buildings.length,p:outline,...box(outline),doors:[d],porches:[],levels:1,h:3.448,
    addr:host.addr,type:'retail',estimated:true,roofShape:'flat',kyrli72:'flower'}
  const front=edge(outline,0),u=1.365
  const position={...front.point(u),b,nx:front.nx,nz:front.nz,estimated:true}
  w.buildings.push(b)
  w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
  site.flower=b
  const previous={x:d.x,z:d.z,id:d.id,name:t.name,type:t.type}
  site.earlier.push({old:previous,d,t})
  old.doors.splice(old.doors.indexOf(d),1)
  movePoint(w.layers.doors,d,position)
  d.kyrli72={key:'flower',i:0,u}
  pin(w,d,2.273)
  Object.assign(t,{name:'7цветик',kyrli72:'flower',searchAlias:'Семицветик',branchHours:'24/7'})
  site.doors.push(d)
  apron(w,site,front,-1.216,0,front.length+.087,2.394)
}

// An old save can refer to this florist through the former furniture mall.
// Require both historical identities before translating the whole visit.
export function formerFlower72(w,data){
  const site=w.sites?.kyrli72
  const s=data?.interior,l=s?.lobby
  if(!site?.flower||s?.id!==1374||![1371,1373].includes(l?.id))return
  const entry=site.earlier.find(q=>q.old.id===s.id)
  if(!entry||s.name!==entry.old.name||s.type!==entry.old.type||
    !(Math.hypot(s.x-entry.old.x,s.z-entry.old.z)<.004))return
  const hall=w.doors[1373].tenants.find(t=>t.type==='department_store')
  if(!hall||hall.type!==l.type||hall.name!==l.name)return
  const entrance=w.doors[l.id]
  const before=w.sites.kyrli71.earlier.find(q=>q.old.id===l.id)?.old
  if(![entrance,before].some(p=>p&&Math.hypot(p.x-l.x,p.z-l.z)<.004)||
    !(Math.hypot(l.x-data.location.x,l.z-data.location.z)<12))return
  const {t,d}=entry,yaw=Math.atan2(-d.nx,d.nz)
  return {...data,view:yaw,location:{x:d.x+d.nx*1.12,z:d.z+d.nz*1.12,yaw},
    interior:{id:d.id,name:t.name,type:t.type,x:d.x,z:d.z}}
}

function apartments(w,site,b,face,doors){
  if(!b||doors.some(([,id])=>id!=null&&(!w.doors[id]?.porch?.estimated||w.doors[id].b!==b)))return
  const side=edge(b.p,face)
  for(const [j,[u,id]]of doors.entries()){
    if(u<.77||u>side.length-.77)continue
    site.stairs.push(id??w.doors.length)
    placeNumberedPorch(w,b,face,u,j+1,id,0,'kyrli72')
  }
  b.porches.sort((a,b)=>a.stairNo-b.stairNo)
}

// The street entrance under the green sign serves Narodny's indoor stalls.
// Keep both old shop identities attached to that entrance for purchases.
const market=[
  [516,'narodny',4,48.14,[
    ['Йола-маркет','08:00-13:00,13:30-20:00'],['Семол','08:00-20:00'],
    ['Бристоль','08:00-22:00','alcohol'],['Котофей','Mo-Fr 08:30-19:30; Sa-Su 08:30-19:00','pet'],
    ['1000 мелочей','Mo-Fr 09:00-19:30; Sa-Su 09:00-19:00','houseware'],
    ['9микро','Mo-Fr 11:00-18:00; Sa 11:00-16:00','electronics_repair'],
    ['Галантерея','08:00-18:00','haberdashery']
  ]],
  [0,'chizhik',4,13.13,[['Чижик','09:00-21:00','supermarket']]],
  [0,'zven',7,2.12,[['Звениговский','08:00-20:00','butcher']]]
]

export function narodnyOutline72(p){
  const e=edge(p,2)
  return [...p.slice(0,6),...coords([e.point(3.11),e.point(3.11,3.126),e.point(66.80,3.126),e.point(66.80)]),...p.slice(6)]
}

function additional(w,site,box,contains,out){
  const b=w.buildings[973],old=b?.p
  if(b?.addr===address+'24'&&old.length===8&&b.porches?.length===3){
    const p=narodnyOutline72(old)
    resize(w,b,box,p)
    installRetail(w,b,market,contains,out,'kyrli72',{516:[-3119.294,-677.5]},[],shopDoor)
    if(!b.kyrli72)resize(w,b,box,old)
    else{
      apartments(w,site,b,0,[[7.22,4368],[26.54,4369],[47.55],[67.43,4370]])
      const annex=p.slice(6,14),shops=b.doors.filter(d=>d.kyrli72?.i===4)
      b.volumes=[
        {...b,p:old,...box(old),doors:b.doors.filter(d=>!shops.includes(d))},
        {...b,p:annex,...box(annex),h:3.895,levels:1,doors:shops,porches:[],parts:undefined,roofShape:'flat',roofHeight:0}
      ]
      b.wingHeights=3.895
      for(const d of b.doors)if(d.kyrli72)pin(w,d,d.kyrli72.i===4?1.993:2.096)
      const front=edge(p,4)
      apron(w,site,front,-1.827,0,front.length+1.827,4.52)
      apron(w,site,front,46.725,4.52,49.56,13.466)
      apron(w,site,edge(p,0),.09,0,edge(p,0).length-.09,2.932,'tar')
    }
  }

  const c=w.buildings[254]
  if(c?.addr!==address+'22'||c.p.length!==8||c.porches?.length!==3)return
  const stores=[[160,'mebel',2,40.58,[['Мебель для вас','Mo-Fr 09:00-19:00; Sa 09:00-17:00']]]]
  installRetail(w,c,stores,contains,out,'kyrli72',{160:[-3008.393,-683.782]},
    [[160,'Мебельный','Мебель для вас','furniture','furniture']],shopDoor)
  if(!c.kyrli72)return
  pin(w,w.doors[160],2.08)
  // Older provisional entrances were all placed against the shop. Match
  // them to the new yard positions from east to west.
  apartments(w,site,c,0,[[8.08,3179],[27.95],[46.18,3178],[66.05,3177]])
  apron(w,site,edge(c.p,2),35.43,0,45.68,2.5)
  apron(w,site,edge(c.p,0),.09,0,edge(c.p,0).length-.09,2.581,'tar')
}

// The estate plan shows the only stairwell on the south face. The salon
// stands near the opposite corner and has its own exterior flight.
function salon(w,site,contains,out){
  const b=w.buildings[1010]
  if(b?.addr!==address+'26'||b.p.length!==8||b.porches?.length!==1||
    w.doors[4432]?.b!==b||!w.doors[4432].porch?.estimated)return
  const stores=[[0,'uspekh',2,18.384,[['Успех','Mo-Fr 08:30-19:30; Sa-Su 09:00-17:30','hairdresser']]]]
  installRetail(w,b,stores,contains,out,'kyrli72',{},[],shopDoor)
  if(!b.kyrli72)return
  apartments(w,site,b,0,[[6.74,4432]])
  apron(w,site,edge(b.p,0),5.48,0,8.0,12.338,'tar')
  apron(w,site,edge(b.p,2),16.175,0,20.36,5.541)
  apron(w,site,edge(b.p,2),20.36,2.822,28.336,5.541)
}

export function kyrli72(w,contains,box){
  const out=[]
  if(!w.sites.prokhorova72||!w.sites.kyrli71||w.sites.kyrli72)return out
  const site=w.sites.kyrli72={first:w.doors.length,stairs:[],doors:[],earlier:[],aprons:[]}
  home(w,site,box,contains,out)
  flower(w,site,box)
  additional(w,site,box,contains,out)
  salon(w,site,contains,out)
  return out
}
