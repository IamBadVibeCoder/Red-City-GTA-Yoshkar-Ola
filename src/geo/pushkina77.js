import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'
import {movePoint} from './branches.js'
import {installRetail} from './retail47.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'
import {pitchedRidge} from './soviet-yard75.js'
import {installWings,refreshWingDoors} from './wings46.js'

// The through drive bends around the south end of Lermontova 6's
// one-storey wing before reaching Shkolnaya. Keep the junction fixed.
export const lermontovaBend77=[
  [[6766],-5203.2,-31.6,-5202.986,-29.824]
]

const previous={
  1161:[-5249.2,-58.986],
  1872:[-5530.833,-254.333],
  7523:[-5309.018295057225,-209.2214167318291]
}
const renamed=[[1161,'Серая зебра','Зебра','bar']]

function pave(w,e,a,b,c,d,material='tar'){
  const p=[e.point(a,c),e.point(b,c),e.point(b,d),e.point(a,d)].flatMap(t=>[t.x,t.z])
  return courtApron(w,{p,material,access:false})
}

export function pushkinaBays77(w){
  if(!w.sites.sovietEast76||w.sites.pushkinaBays77||w.buildings[13157]?.addr!=='улица Пушкина, 24')return []
  const s=w.segments[7945]
  if(s?.a.x!==-5502.3||s.b.z!==-233.5)return []
  // The door is on the east return. The cars stand perpendicular to
  // Pushkina, in front of the blind wall rather than across the entry.
  const at=(u,d)=>[s.a.x+s.dx*u-s.dz*d,s.a.z+s.dz*u+s.dx*d]
  const pad=courtApron(w,{p:[at(10.084,1.94),at(44.6,1.94),at(42.245,9.948),at(11.461,9.948)].flat(),access:false})
  s.pavedPocket=true
  w.sites.pushkinaBays77={first:w.parking.length,count:8,pad}
  return [[-21050,...at(27.321,6.389),Math.atan2(s.dz,s.dx),8,true,'unmarked',.72]]
}

function setOutlines(w,b,store,box){
  // The old two automatic housing portals are already numbered. Change
  // both footprints together now so earlier generated IDs remain stable.
  const layer=w.layers.buildings
  for(const bin of layer.bins.values()){
    const k=bin.indexOf(b)
    if(k>=0)bin.splice(k,1)
    const j=bin.indexOf(store)
    if(j>=0)bin.splice(j,1)
  }
  function apply(obj,p){
    Object.assign(obj,box(p),{p})
    layer.insert(obj,obj.left,obj.top,obj.right,obj.bottom,5)
  }
  const p=[-5543.688,-258.877,-5528.359,-260.472,-5533.424,-308.911,-5548.741,-307.329]
  apply(b,p)
  const front=edge(p,0),e=edge(p,1)
  const west=front.point(-1.707,13.246),east=front.point(25.269,13.246)
  const back=front.point(-1.707),limit=e.point(6.471)
  const corner=front.point(25.269,-6.471)
  apply(store,[west.x,west.z,east.x,east.z,corner.x,corner.z,limit.x,limit.z,p[2],p[3],back.x,back.z])
  Object.assign(store,{levels:1,h:4.718,roofShape:'flat',otherAddress:b.addr,pyat77:true})
  b.pushkinEnd76=0
  b.suburbHome='pushkina77'
  pave(w,edge(b.p,3),-.284,48.956,.023,3.126)
  for(const u of [7.31,20.57,37.742])pave(w,edge(b.p,3),u-1.228,u+1.228,3.061,8.094)
  pave(w,edge(store.p,5),-.048,14.622,.017,5.75)
  pave(w,edge(store.p,1),-.176,19.666,.018,3.319)
  pave(w,edge(store.p,1),-.166,8.808,3.264,12.213)
  pave(w,edge(store.p,0),-.542,28.264,.017,2.426)
}

// The lower, northern two stairwells have five floors, the high
// street end has the house's only lift. Draw the party wall only
// above the shorter roof. Keep the existing stair numbers and doors.
function splitBlock(b,box){
  const pt=i=>b.p.slice(i*2,i*2+2)
  const point=(i,u)=>{
    const a=edge(b.p,i).point(u)
    return [a.x,a.z]
  }
  let south,north,high,low
  if(b.id===13155){
    const seam=point(5,7.672)
    south=[...pt(0),...pt(1),...pt(2),...pt(3),...pt(4),...pt(5),...seam]
    north=[...pt(0),...seam,...pt(6),...pt(7)]
    high=[0,1,2,3,4,5,-2]
    low=[-1,5,6,7]
  }else{
    const west=point(3,25.162),east=point(1,edge(b.p,1).length-25.162)
    south=[...pt(0),...pt(1),...east,...west]
    north=[...west,...east,...pt(2),...pt(3)]
    high=[0,1,-2,3]
    low=[-1,1,2,3]
  }
  const parts=[{p:south,h:24.8},{p:north,h:15.5}]
  const shell={...b,levels:8,h:25.3,parts,pushkinHomes77:true}
  if(!installWings(shell,box,[b.id,25.3,b.p[0],b.p[1],[[24.8,[],high],[15.5,[],low]]]))return
  const [a,c]=shell.volumes
  pitchedRidge(a,b.id===13155?1:3,2.542)
  pitchedRidge(c,1,2.263)
  for(const v of shell.volumes)for(const d of v.doors)if(d.porch)d.lobbyFloors=v.levels
  Object.assign(b,{volumes:shell.volumes,wingHeights:shell.wingHeights,levels:8,h:25.3,
    pushkinHomes77:true,ridgeLimit:shell.h+a.roofHeight})
}

export function pushkina77(w,box,contains){
  const b=w.buildings[13157],store=w.buildings[21050],s=w.buildings[29685]
  const zebra=w.buildings[21052],meat=w.buildings[21051]
  const old=w.doors[1161],out=[]
  if(!w.sites.pushkinaBays77||w.sites.pushkina77||b?.p[0]!==-5529.1||store?.p[0]!==-5529.9||
     b.doors.length!==2||![6148,6149].every(id=>w.doors[id]?.b===b&&w.doors[id].porch?.estimated)||
     w.doors[1872]?.b!==store||w.doors[7523]?.b!==s||!s.sovietEast76||old?.b.id!==8288||
     old.tenants.length!==1||old.tenants[0].name!=='Серая зебра'||zebra?.pushkinFront76!==13155||
     meat?.pushkinFront76!==13156)return out
  const site=w.sites.pushkina77={first:w.doors.length,earlier:[],doors:[],gates:{}}
  setOutlines(w,b,store,box)
  for(const [u,n,key] of [[7.31,1,6149],[20.57,2,null],[37.742,3,6148]])
    placeNumberedPorch(w,b,3,u,n,key,4,'pushkina77')

  // The cafe moved from Lermontova, 6. Keep the ID of the actual
  // business and its interior instead of adding a second sushi counter.
  old.b.doors.splice(old.b.doors.indexOf(old),1)
  old.b=zebra
  zebra.doors.push(old)
  meat.otherAddress=w.buildings[13156].addr
  zebra.otherAddress=w.buildings[13155].addr
  const groups=[
    [store,[[1872,'five',1,2.733,[['Пятёрочка','08:00-22:00']]]]],
    [zebra,[[1161,'zebra',0,11.771,[['Зебра','10:00-23:00']]]]],
    [meat,[[0,'garibaldi',0,9.241,[['Гарибальди',null,'butcher']]]]],
    [s,[[7523,'ples',0,8.164,[['Плёс','08:00-20:00']]],
        [0,'magnit',8,8.017,[['Магнит','08:00-22:00','supermarket']]]]]
  ]
  for(const [house,rows] of groups)
    installRetail(w,house,rows,contains,out,'pushkina77',previous,renamed)
  for(const d of site.doors){
    site.gates[d.pushkina77.key]=d
    const t=d.tenants[0]
    if(d.b.otherAddress)t.addr=d.b.otherAddress
    if(d===old)t.searchAlias='Серая зебра Zebra cafe Пушкина 18'
    if(!previous[d.id])continue
    t.savedTill??=[t.x,t.z,t.name].join('|')
    movePoint(w.layers.pois,t,{building:d.b.id,x:d.x-2.833*d.nx,z:d.z-2.833*d.nz})
  }
  lermontova77(w,contains,out)
  refreshWingDoors(s)
  for(const id of [13155,13156,13157])splitBlock(w.buildings[id],box)
  return out
}

function lermontova77(w,contains,out){
  const b=w.buildings[8288]
  if(b?.p[0]!==-5254.6||w.doors[1163]?.b!==b||w.doors[1164]?.b!==b)return
  const site=w.sites.lermontova77={doors:[],earlier:[]}
  const prior={1163:[-5227.182,-60.633],1164:[-5239.268,-44.52]}
  // Two independent north-facing stairs. The beauty shop shares
  // the western landing with Market rather than using the rear wall.
  installRetail(w,b,[
    [1163,'ozon',2,23.573,[['Ozon','09:00-21:00']]],
    [1164,'nado',2,45.974,[
      ['Надо','Mo-Fr 09:00-19:00; Sa-Su 09:00-18:00'],['Яндекс Маркет','09:00-21:00']
    ]]
  ],contains,out,'lermontova77',prior,[])
  for(const d of site.doors){
    const u=d.lermontova77.u
    pave(w,edge(b.p,2),u-3.316,u+3.316,.012,4.253)
    for(const [i,t] of d.tenants.entries()){
      t.addr=b.addr
      t.savedTill??=[t.x,t.z,t.name].join('|')
      const q=edge(b.p,2).point(u+i*1.72,-2.61)
      movePoint(w.layers.pois,t,{building:b.id,x:q.x,z:q.z})
    }
  }
}

export function pushkinaSteps77(w,steps){
  for(const d of w.sites.lermontova77?.doors||[])
    steps(d,1.311,2.489,d.id===1163?1.624:1.885,.605,4,d)

  const k=w.sites.pushkina77?.gates
  if(!k)return
  if(k.five)steps(k.five,1.18,1.785,1.462,.29,2,k.five,false)
  if(k.zebra)steps(k.zebra,1.191,2.024,2.253,.42,3,k.zebra)
  if(k.garibaldi)steps(k.garibaldi,.839,1.159,1.679,.147,1,k.garibaldi,false)
  if(k.ples)steps(k.ples,1.267,1.848,1.509,.318,2,k.ples,false)
  if(k.magnit)steps(k.magnit,1.516,2.364,1.939,.42,3,k.magnit)
}
