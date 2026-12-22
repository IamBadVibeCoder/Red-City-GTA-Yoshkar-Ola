import {schoolFence66} from './school-fence66.js'
import {ruemOutline} from './ruem-ground66.js'
import {edge} from './blocks.js'
import {lay} from './walk.js'
import {installRetail} from './retail47.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'

// The old hull of the corner pavilion included the parking strip. Keep
// its northeast corner and the north edge bearing. The southern return
// and west storefront follow the roof outline, inside the old bounds.
function corner(w,box){
  const b=w.buildings[13272],d=w.doors[7499]
  if(b?.p[0]!==-8077.9||b?.p[1]!==305.3||b.ruem!=='shop'||d?.b!==b||b.doors.length!==1)return
  b.p=ruemOutline(b)
  Object.assign(b,box(b.p),{h:4.34,levels:1})
  delete d.publicWalk
}

// The public address marker of the hardware shop lies on the outer
// face of the retail gallery. The old rectangle stopped at the rear
// wall of the shopfronts. Both adjoining halves share the same corner.
function kooperativnaya(w,box){
  const [north,south,low]=[20427,10378,23088].map(i=>w.buildings[i])
  if(north?.p[0]!==-7912.4||south?.p[0]!==-7917||low?.p[0]!==-7921.9||
     [north,south,low].some(b=>b.doors.length))return
  north.p=ruemOutline(north)
  south.p=ruemOutline(south)
  south.type='retail'
  south.ruem66=true
  for(const b of [north,south]){
    // Include the new edge in the adjacent spatial bin.
    const layer=w.layers.buildings
    for(const bin of layer.bins.values()){
      const at=bin.indexOf(b)
      if(at>=0)bin.splice(at,1)
    }
    Object.assign(b,box(b.p))
    layer.insert(b,b.left,b.top,b.right,b.bottom,5)
  }
  // 10Б has its own diagonal doorway facing the turn, beside the
  // pharmacy. Both cut corners are within the old rectangle.
  low.p=ruemOutline(low)
  Object.assign(low,box(low.p))
}

const previous={7499:[-8065.00045,280.74997]}
const units=[
  [13272,'улица Победы, 4Б',[
    [7499,'cheese',4,8.61,[['Сернурский сырзавод'],['Шокта',null,'dairy']]],
    [0,'night',3,10.26,[['Магазин продуктов','24/7','convenience']]],
    [0,'max',3,22.94,[['Максавит','08:00-21:00','pharmacy']]]
  ]],
  [20427,'Кооперативная улица, 8',[
    [0,'fix',2,3.8,[['Fix Price','08:00-20:00','variety_store']]],
    [0,'bolts',2,16,[['Крепёж',null,'hardware']]],
    [0,'pint',2,30.23,[['Пинта Хаус','11:00-01:00','alcohol']]],
    [0,'plus',2,35.04,[['АптекаПлюс','08:00-20:00','pharmacy']]]
  ]],
  [23088,'Кооперативная улица, 10Б',[
    [0,'bristol',3,2.86,[['Бристоль','08:00-22:00','alcohol']]],
    [0,'zdrav',2,2.64,[['Здравсити','08:00-20:00','pharmacy']]]
  ]],
  [23089,'Кооперативная улица, 10А',[
    [0,'smoke',2,5.91,[['Smoke Shop','12:00-22:00','tobacco']]],
    [0,'butcher',2,3.717,[['Звениговский','08:00-20:00','butcher']]]
  ]],
  [29919,'Лесная улица, 22',[
    [0,'spring',16,6.36,[['Родничок, корпус № 3',null,'kindergarten']]]
  ]],
  [21043,'Лесная улица, 14',[
    [0,'pivteka',1,8.85,[['Пивтека','Mo-Fr 12:00-00:00; Sa-Su 10:00-00:00','alcohol']]],
    [0,'rodina',2,61.25,[['Родина','07:30-21:30','convenience']]],
    [0,'favourite',3,58.74,[['Любимый',null,'convenience']]]
  ]],
  [13265,'улица Шумелёва, 30',[
    [0,'bird',2,5.72,[['Птица плюс','08:00-21:00','butcher']]]
  ]],
  [8936,'улица Шумелёва, 28 к2',[
    [0,'tale',6,2.66,[['Лесная сказка',null,'kindergarten']]]
  ]]
]
function measured(w,b,i,u){
  const e=edge(b.p,i)
  if(u<1.6||u>e.length-1.6)return
  const d={id:w.doors.length,...e.point(u),nx:e.nx,nz:e.nz,b,estimated:true,tenants:[]}
  if(b.doors.some(o=>!previous[o.id]&&Math.hypot(d.x-o.x,d.z-o.z)<2.13))return
  for(const distance of [.924,1.74,2,2.966]){
    const p=e.point(u,distance)
    if(w.blocked(p.x,p.z,.514))return
  }
  if(lay(w,d,b.id===8936))return d
}

export function ruem66(w,box,contains){
  const out=[]
  if(!w.sites.remzavod65||!w.sites.ruem||w.sites.ruem66)return out
  w.sites.ruem66={first:w.doors.length,doors:[],earlier:[]}
  const tower=w.buildings[30824]
  if(tower?.p[0]===-7975.8&&tower.levels===8&&!tower.porches.length){
    tower.type='apartments'
    tower.structure='brick'
    indexNumberedHomes(w,{first:w.doors.length,profiles:[[30824,'улица Победы, 4',8,3,[[2,3.87,null]]]]},'ruem66')
  }
  const school=w.buildings[29919]
  if(school?.type==='kindergarten'&&school.p[0]===-8402.1&&!school.doors.length){
    // Align the centre of the paired west wings with the middle door.
    // The projected entrance and the roof imagery agree within a metre.
    school.p=ruemOutline(school)
    Object.assign(school,box(school.p),{h:9.58})
  }
  const flats=w.buildings[21043]
  if(flats?.p[0]===-8463.6&&flats.p[3]===516.8&&flats.porches.length===7){
    const l=edge(flats.p,0),r=edge(flats.p,2)
    const a=l.point(l.length+6.1),c=r.point(-6.1)
    flats.p=[...flats.p.slice(0,2),a.x,a.z,c.x,c.z,...flats.p.slice(6)]
    Object.assign(flats,box(flats.p))
  }
  if(school?.addr==='Лесная улица, 22'){
    const e=edge(school.p,16),point=(u,d)=>e.point(u,d)
    const runs=[[-19.69,19.73,3.319,19.73],[8.045,19.73,29.571,19.73],
      [-19.69,19.73,-19.69,15.46],[29.571,19.73,29.571,15.48],
      [-19.69,15.46,-24.29,11.38],[29.571,15.48,33.038,12.08]]
    w.sites.ruem66.fence=runs.flatMap(([u,d,a,b])=>schoolFence66(w,point(u,d),point(a,b)))
  }
  corner(w,box)
  kooperativnaya(w,box)
  for(const [id,address,rows]of units){
    const b=w.buildings[id]
    if(!b||b.addr&&b.addr!==address)continue
    b.addr=address
    installRetail(w,b,rows,contains,out,'ruem66',previous,[],measured)
  }
  for(const t of out)if(t.ruem66==='pint'||t.ruem66==='pivteka')t.draft62='tap'
  for(const d of w.sites.ruem66.doors){
    if(d.b.id===13265||d.b.id===21043)d.ruem66.shopWall=true
    if(d.b.id===13272)for(const t of d.tenants){
      t.addr='улица Победы, 4Бк'+(d.ruem66.key==='cheese'?2:1)
    }
  }
  return out
}

// Shallow flush thresholds around the bus square. Only the raised
// west entrance of the preschool has a full flight and rails.
export function ruemSteps66(w,steps){
  for(const d of w.sites.ruem66?.doors||[]){
    if(d.ruem66.key==='spring')steps(d,1.56,4.44,1.765,1.39,10,d,true)
    const count={pivteka:5,rodina:7,favourite:7,bird:3}[d.ruem66.key]
    if(count)steps(d,1.26,1.26+count*.302,1.453,count*.143,count,d,true)
    if(d.ruem66.key==='plus')steps(d,.92,1.21,.93,.14,1,d,false)
  }
}
