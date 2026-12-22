import {edge} from './blocks.js'
import {listedBranches} from './branches.js'
import {clearanceTools,localFrame} from './civic-square.js'

// Shop numbers and brand changes follow dealership directories. A public
// entrance is kept on the display elevation even where an indoor shop point
// used to snap to an adjacent service alley. All door IDs survive the move.
function moveTenant(w,id,bid,name,i,u,source){
  const d=w.doors[id],b=w.buildings[bid]
  if(!d||!b)return
  const side=edge(b.p,i),p=side.point(u)
  clearanceTools(w).move(d,localFrame(p.x,p.z,side.angle))
  if(d.b!==b){
    d.b.doors.splice(d.b.doors.indexOf(d),1)
    d.b=b
    b.doors.push(d)
  }
  d.mapped=false
  for(const t of d.tenants){
    const bin=w.layers.pois.at(t.x,t.z)
    if(bin.includes(t))bin.splice(bin.indexOf(t),1)
    const q=side.point(u,-3.747)
    Object.assign(t,q,{building:bid,name,source,addr:b.addr,estimated:true})
    w.layers.pois.insert(t,t.x,t.z)
  }
}

export function dealerships(w,contains){
  if(w.doors[1268]?.b.id!==10163||w.doors[2025]?.b.id!==28931)return []
  w.buildings[10163].addr='Кокшайский проезд, 49А'
  w.buildings[12841].name='Леон'
  moveTenant(w,1268,10163,'TENET',3,17.713,'mag-motors')
  moveTenant(w,1269,10186,'Changan',1,21.556,'mag-motors')
  moveTenant(w,1270,10163,'Geely',3,58.727,'mag-motors')
  moveTenant(w,1507,12841,'Livan',1,8.739,'livan-leon')
  moveTenant(w,2025,28931,'Haval City',3,22.386,'haval-tts')
  moveTenant(w,2032,28939,'Tenet Plus',1,23.269,'tenet-tts')
  const branches=listedBranches(w,contains,[
    ['F5','car_wash','f5carwash',[[12848,'улица Чехова, 10',2,55.185]]],
    ['ГАЗ • МАГ Моторс','truck','mag-motors',[[7982,'улица Строителей, 110Б',1,8.312]]],
    ['МАГ Моторс • Авто с пробегом','car','mag-motors',[[7982,'улица Строителей, 110Б',0,8.821]]]
  ])
  twin(w)
  hardstand(w)
  return branches
}

// Both entrances face Libknekhta. An older view shows Geely in the
// right-hand display window. The newer Mag Motors front identifies Volga.
function twin(w){
  const main=w.doors[653],b=main.b
  if(b.id!==1388||main.tenants.length!==1)return
  const side=edge(b.p,0)
  moveTenant(w,653,1388,main.tenants[0].name,0,10.966,'mag-motors')
  const d={id:w.doors.length,b,...side.point(36.081),nx:side.nx,nz:side.nz,
    tenants:main.tenants.slice(),estimated:true,alternate:main.id,exitLabel:'Через зал Volga'}
  main.exitLabel='Через зал Belgee'
  b.doors.push(d)
  w.doors.push(d)
  w.layers.doors.insert(d,d.x,d.z)
  if(w.coverage)w.coverage.entrances++
}

// Height from the visible glazing modules and upper frieze, in metres.
// Additional tuples define the depth of hardstanding on each OSM edge.
const sites=[
  [1388,7.815,[0,11.67],[5,4.91]],
  [2655,6.8,[10,20.631],[6,16.381],[8,14.758]],
  [5242,9.9,[0,12.475],[3,9.294]],
  [5744,6.8,[0,6.048],[3,4.325]],
  [5759,6.8,[2,9.327],[3,8.314]],
  [7903,6.358,[3,10.346]],
  [7982,6.55,[0,17.386],[1,17.853],[2,5.46],[3,5.152]],
  [8566,4.49,[0,4.713]],
  [8929,6.8,[3,10.157],[6,6.02],[7,4.173]],
  [10163,9.016,[2,5.726],[3,14.185]],
  [10186,8.742,[1,17.568],[0,4.153]],
  [12759,8.612,[0,8.94],[9,6.545]],
  [12841,6.8,[1,9.121],[0,5.23]],
  [13095,6.8,[7,7.24],[8,5.927],[6,11.174]],
  [13550,9.9,[1,10.487],[2,9.74],[4,8.377],[5,10.247]],
  [28930,8.051,[0,6.554],[1,5.298],[2,10.839],[3,13.512]],
  [28931,8.674,[0,4.74],[1,4.948],[2,13.635],[3,14.108]],
  [28938,8.166,[3,8.631],[4,11.362],[5,12.366]],
  [28939,7.946,[1,14.133],[2,11.466],[3,5.219]],
  [29902,3.717,[0,6.21]],
  [30059,6.8,[3,5.137],[0,7.934]]
]

function hardstand(w){
  const {reserve}=clearanceTools(w)
  for(const [id,h,...aprons] of sites){
    const b=w.buildings[id]
    if(!b?.doors.length)continue
    b.h=h
    b.carLot=[]
    for(const [i,depth] of aprons){
      const e=edge(b.p,i)
      const a=e.point(-2.885,depth*.5),z=e.point(e.length+2.885,depth*.5)
      reserve(a,z,depth+.19)
      b.carLot.push({a,z,depth})
    }
  }
  // Join Stroiteley 110 and 110B across the north forecourt. The access
  // arm in OSM serves both display areas.
  const b=w.buildings[7982],e=edge(b.p,1)
  for(const [l,r,d,depth] of [[-17.281,26.143,8.934,17.285],[-8.446,28.048,-22.927,12.877]]){
    const a=e.point(l,d),z=e.point(r,d)
    reserve(a,z,depth)
    b.carLot.push({a,z,depth})
  }
}
