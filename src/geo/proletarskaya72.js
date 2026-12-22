import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {installRetail} from './retail47.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'
import {courtApron} from './court-aprons.js'

const address='Пролетарская улица, 40',daily='09:00-21:00',office='Mo-Fr 08:00-17:00'
const ortho='Mo-Sa 09:00-19:30; Su 10:00-17:00'
const earlier={
  1321:[47.042,-1427.831],1322:[37.87,-1412.824],1324:[1.423,-1371.791],
  1325:[-7.48,-1374.985],1326:[-27.798,-1382.275],7498:[43.298,-1382.518]
}
const renamed=[
  [1321,'Сбербанк','Эталон-Мед','bank','medical_supply'],
  [1322,'Ангстрем','Николь','furniture','hairdresser'],
  [1324,'Квадраты','Яндекс Маркет','estate_agent','outpost']
]
const stores=[
  [10507,[
    [1321,'equipment',2,19.53,[['Эталон-Мед',office]]],
    [1322,'salon',1,2.77,[['Николь','Mo-Fr 09:00-19:30; Sa-Su 09:00-17:00']]]
  ]],
  [10512,[
    [1326,'ortho',8,6.593,[
      ['ОртоЛайф',ortho],['Центр стопы и осанки','Mo-Fr 09:00-19:00; Sa-Su 10:00-17:00','medical_supply'],
      ['Марисувенир','Mo-Fr 10:00-19:00; Sa-Su 10:00-17:00','gift'],
      ['Йошкин КотоХод','Mo-Fr 09:00-19:00; Sa-Su 10:00-17:00','museum'],['Федерация северной ходьбы Республики Марий Эл',ortho,'office']
    ]],
    [1325,'maks',8,19.259,[['Максавит','08:00-21:00']]],
    [1324,'parcel',8,24.241,[['Яндекс Маркет',daily],['Ozon',daily]]],
    [7498,'cheese',8,38.797,[
      ['Сернурский сырзавод','08:00-20:00'],['Медтехника 12','Mo-Fr 08:00-18:00','medical_supply'],
      ['Рукодельница','Mo-Fr 09:00-19:00; Sa 10:00-16:00','tailor']
    ]],
    [0,'angler',8,44.058,[['Привал','Mo-Th 09:00-19:00; Fr-Sa 09:00-20:00; Su 10:00-18:00','fishing']]],
    [0,'watch',0,14.618,[['ЧОП «Охрана»',office,'office']]]
  ]],
  [20027,[
    [0,'april',5,19.447,[['Апрель','08:00-20:00','pharmacy']]],
    [0,'meat',5,24.338,[['ФерМама','09:00-20:00','butcher']]]
  ]]
]

// Three apartment wings share one current address. Numbers start at the
// north-west end, turn twice, then finish at Shabdara. The two existing
// stairwells keep both their saved handles and old world coordinates.
const lobby=[
  [10507,5,7.89],[10507,5,21.84],[10507,5,40.49],[10507,0,3.051],
  [10508,2,11.25,5905],[10508,2,36.35,5904],
  [10512,3,2.589],[10512,4,7.907],[10512,4,23.06],[10512,6,3.522]
]

function tunnel(w,b,box){
  const front=edge(b.p,2),rear=edge(b.p,0)
  const start=5.238,end=7.971,base=2.963
  const toBack=u=>{
    const p=front.point(u)
    return ((p.x-rear.x)*front.nz-(p.z-rear.z)*front.nx)/(rear.nz*front.nz+rear.nx*front.nx)
  }
  const back=toBack(end),finish=toBack(start)
  const a=front.point(start),b1=front.point(end),c=rear.point(back),d=rear.point(finish)
  const south=[d.x,d.z,...b.p.slice(2,6),a.x,a.z]
  const north=[...b.p.slice(0,2),c.x,c.z,b1.x,b1.z,...b.p.slice(6)]
  b.groundWings=[south,north].map(p=>({...box(p),p,h:base}))
  const roof={...box(b.p),p:b.p,base,h:b.h}
  b.upperVias=[roof]
  w.layers.ceilings.insert(roof,roof.left,roof.top,roof.right,roof.bottom,5)
  b.crossing72={start,end,back,finish,a,b:b1,c,d,base}
  courtApron(w,{p:[front.point(start,4),front.point(end,4),rear.point(back,4),rear.point(finish,4)].flatMap(p=>[p.x,p.z]),material:'stone'})
}

export function proletarskaya72(w,contains,box){
  const [north,side,south,wing]=[10507,10508,10512,20027].map(i=>w.buildings[i])
  if(!w.sites.kyrli72||w.sites.proletarskaya72||north?.addr!=='улица Данилина, 98'||
    side?.addr!==address||south?.addr!=='Пролетарская улица, 42'||wing?.attached69?.parent!==10512||
    ![1321,1322,1324,1325,1326,7498].every((id,i)=>w.doors[id]?.b===[north,side,south,south,south,side][i])||
    ![5904,5905].every(id=>w.doors[id]?.b===side&&w.doors[id].porch?.estimated))return []
  const site=w.sites.proletarskaya72={first:w.doors.length,earlier:[],doors:[],gates:{},stairs:[]},out=[]
  for(const [b,h,levels]of [[north,19.812,6],[side,28.5,9],[south,19.852,6],[wing,3.7,1]]){
    if(b.addr&&b.addr!==address)b.otherAddress=b.addr
    Object.assign(b,{addr:address,proletarskaya72:true,levels,h})
    if(b!==wing)Object.assign(b,{type:'apartments',year:2003,structure:'brick',roofShape:'hipped',roofHeight:1.824})
  }
  tunnel(w,north,box)
  for(const [id,b]of [[1322,north],[7498,south]]){
    const d=w.doors[id]
    side.doors.splice(side.doors.indexOf(d),1)
    b.doors.push(d)
    d.b=b
  }
  for(const [id,rows]of stores)
    installRetail(w,w.buildings[id],rows,contains,out,'proletarskaya72',earlier,renamed)
  for(const d of site.doors){
    site.gates[d.proletarskaya72.key]=d
    for(const t of d.tenants){
      if(!earlier[d.id]||t.source==='proletarskaya72')continue
      t.savedTill??=[t.x,t.z,t.name].join('|')
      movePoint(w.layers.pois,t,{building:d.b.id,addr:address,x:d.x-d.nx*2.013,z:d.z-d.nz*2.013})
    }
  }
  for(const [index,[id,i,u,key]]of lobby.entries()){
    const b=w.buildings[id]
    placeNumberedPorch(w,b,i,u,index+1,key,2,'proletarskaya72')
    site.stairs.push(w.doors[key??w.doors.length-1])
  }
  for(const b of [north,side,south])b.porches.sort((a,b)=>a.stairNo-b.stairNo)
  return out
}

export function stoops72(w,steps){
  if(!w.sites.proletarskaya72)return
  const {equipment,salon,angler,watch,april,meat}=w.sites.proletarskaya72.gates
  // Both flights in the old wing descend parallel to the street, leaving
  // a clear pedestrian route from the arch to the courtyard asphalt.
  for(const [d,n,span,shift]of [[equipment,12,1.456,1.109],[salon,7,1.12,1.039]]){
    if(!d)continue
    const {x,z,nx,nz}=d,half=shift-.067
    const p={x:x+shift*nx,z:z+shift*nz,nx:nz,nz:-nx}
    steps(p,span,span+.269*n,half,n*.147,n,d,false)
    const s=d.stairs
    Object.assign(s,{side:true,shift,entryDepth:0})
    steps({...p,nx:-nz,nz:nx},span,span,half,s.height,0,null,false)
    if(d===salon){
      // A straight line back to the lane cuts diagonally through the
      // lower half of the stair. Turn at grade, beyond the last tread.
      const road=w.segments[1582]
      d.measuredWalk={depth:shift,road,path:[
        s.at(0,0),s.at(0,span),s.at(0,s.depth+.486),s.at(-2.328,s.depth+.486),
        {x:road.b.x+1.54,z:road.b.z-.69}
      ]}
    }
    for(const [a,b]of [[s.at(half,-span),s.at(half,s.depth)],[s.at(-half,-span),s.at(half,-span)]]){
      const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)
      const seg={a,b,dx:dx/len,dz:dz/len,len}
      w.layers.fixed.insert({s:seg,r:.044,thinRail:s},a.x,a.z,b.x,b.z,5.08)
    }
  }
  if(angler)steps(angler,1.086,2.77,1.063,.915,6,angler)
  if(watch)steps(watch,1.13,3.337,1.255,1.216,8,watch)
  if(april)steps(april,1.321,2.611,1.551,.648,4,april,false)
  if(meat)steps(meat,1.324,2.618,1.977,.651,4,meat,false)
}

export function proBays72(w){
  if(!w.sites.arcadeBays71||w.sites.proBays72||w.segments[1584]?.a.x!==19.28)return []
  const site=w.sites.proBays72={first:w.parking.length,count:0,areas:[],rows:[]},out=[]
  for(const [house,id,t,d,n] of [
    [10507,1581,21.57,-5.155,3],
    [10508,1583,17.42,-5.864,4],
    [10512,1584,19.352,5.849,4]
  ]){
    w.segments[id].pavedPocket=true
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
