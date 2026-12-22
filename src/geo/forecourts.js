import {fuelLayouts} from './fuel-layouts.js'
import {localFrame,clearanceTools} from './civic-square.js'
import {edge} from './blocks.js'

// Where OSM maps the dispensing area but no till building, put a small
// kiosk on the side of the loop, facing the pumps. No changes to the IDs of
// the original buildings, the customer entrances or the service POIs.
function kiosk(w,box,name,x,z,angle,width,depth,addr){
  const frame=localFrame(x,z,angle)
  const p=[]
  for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
    const t=frame.at(width*.5*a,depth*.5*b)
    p.push(t.x,t.z)
  }
  const b={id:w.buildings.length,p,...box(p),type:'kiosk',h:3.941,levels:1,porches:[],doors:[],name,addr,estimated:true}
  w.buildings.push(b)
  w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
  return b
}
function moveTill(w,d,b,i,u){
  const {move}=clearanceTools(w)
  const e=edge(b.p,i),p=e.point(u??e.length/2)
  const ds=d.b.doors
  ds.splice(ds.indexOf(d),1)
  d.b=b
  d.mapped=false
  for(const t of d.tenants){t.building=b.id;t.addr=b.addr}
  b.doors.push(d)
  move(d,localFrame(p.x,p.z,e.angle))
}
export function forecourts(w,box){
  if(w.doors[1226]?.b.id!==8896||w.doors[1737]?.b.id!==19172)return
  // The six OSM objects have both amenity=fuel and shop=*. In particular
  // node 1985533402 is a filling station, using a legacy electronics tag.
  for(const id of [652,828,873,1554,2475,2495])w.doors[id].tenants[0].type='fuel'
  // The door of No. 12009 opens towards the pumps.
  // Correct it before sizing the protected strip between till and island.
  const till=w.doors[873],t=till.tenants[0]
  if(till.b.id===5576&&t.name==='Лукойл'){
    till.b.addr='улица Нолька, 3Е'
    t.branchHours='24/7'
    moveTill(w,till,till.b,3,6.33)
  }
  const octane=w.buildings[23086]
  octane.addr='улица Дружбы, 107А'
  moveTill(w,w.doors[1231],octane,2)
  moveTill(w,w.doors[1737],w.buildings[19219],2)
  moveTill(w,w.doors[1226],kiosk(w,box,'Татнефть',-960.64,-2311.857,-1.187,8.243,5.78,'улица Халтурина, 2'),0)
  moveTill(w,w.doors[1656],kiosk(w,box,'Татнефть',587.491,-2333.351,-1.347,9.246,6.21,'улица Некрасова, 80'),0)
  moveTill(w,w.doors[1726],kiosk(w,box,'Бекар',5178.392,4201.427,1.601,11.693,6.263,'Казанский тракт 7 км, 1'),0)
  w.buildings[12311].addr='улица Строителей, 93Б'
  dispenserIndex(w,box)
}

const addresses=[
  [1365,'улица Крылова, 31'],
  [1447,'улица Строителей, 96А'],
  [1897,'улица Чехова, 18'],
  [1927,'улица Йывана Кырли, 41'],
  [1964,'Новотроицкий, трасса Р176, 8 км'],
  [2053,'Ленинский проспект, 4'],
  [2178,'улица Машиностроителей, 124Г'],
  [2363,'улица Дружбы, 88'],
  [2495,'улица Прохорова, 33']
]

// Pump interaction positions mirror the traffic-preserving centreline.
// A two-sided dispenser can be used from either adjacent lane. The nozzle
// coordinates are global, so a hose is well defined even when reversing in.
function fuelBay(frame,u,v,k,number,height=4.64){
  const p=frame.at(u+k*2.833,v),tap=frame.at(u+k*.415,v)
  return {...p,yaw:frame.angle,side:-k,width:4.15,length:8.78,height,
    radius:1.75,number,nozzle:{...tap,y:1.287}}
}
function depot(w,d,box,row){
  const [x,z,angle,islands,osm,shape]=row
  const {reserve,barrier}=clearanceTools(w)
  const frame=localFrame(x,z,angle)
  const p=shape.length<=3?[[-1,-1],[-1,1],[1,1],[1,-1]].flatMap(([k,j])=>{
    const a=frame.at(shape[0]*.5*k+(shape[2]||0),shape[1]*.5*j)
    return [a.x,a.z]
  }):shape
  const cap={p,base:4.64,h:5.648,...box(p)}
  w.layers.ceilings.insert(cap,cap.left,cap.top,cap.right,cap.bottom,5)
  let left=-5.48,right=5.48,near=-8.233,far=8.233
  d.fuelPumps=[]
  for(const [u,v,side] of islands){
    const standAlone=d.id===1897&&(u<0||u>7)
    const end=standAlone?.832:1.833
    barrier(frame.at(u,v-end),frame.at(u,v+end),.563,standAlone?2.846:4.71)
    for(const k of (side?[side]:[-1,1])){
      d.fuelPumps.push(fuelBay(frame,u,v,k,d.fuelPumps.length+1))
    }
    left=Math.min(left,u-5.354)
    right=Math.max(right,u+5.354)
    near=Math.min(near,v-9.83)
    far=Math.max(far,v+9.83)
  }
  for(let i=0;i<p.length;i+=2){
    const u=(p[i]-x)*frame.c+(p[i+1]-z)*frame.s
    const v=(p[i+1]-z)*frame.c-(p[i]-x)*frame.s
    left=Math.min(left,u-1.889)
    right=Math.max(right,u+1.889)
    near=Math.min(near,v-3.237)
    far=Math.max(far,v+3.237)
  }
  if(d.id===1897){
    d.b.h=3.882
    // Tall summer trees visible behind the shop in the completed-project
    // image. Keep the two road entrances clear of this estimated planting.
    w.sites.chekhovaTrees=[
      [-7544.4,-472.1,13.7],[-7541.6,-479.8,14.2],[-7548.3,-483.9,12.4],[-7545.1,-491.2,15.2],
      [-7541.8,-501.6,14.4],[-7532.2,-505.3,14.9],[-7524.6,-503.1,16.3],[-7517.2,-500.4,11.7],
      [-7513.2,-494.6,13.8],[-7504.3,-501.9,14.1],[-7514.3,-482.2,16.2],[-7507.9,-475.3,14.3],
      [-7500.8,-481.9,12.6],[-7493.6,-476.3,14.2],[-7486.3,-478.9,13.8],[-7483.2,-464.2,13.2],
      [-7484.5,-452.4,11.8],[-7491.2,-462.6,13.1],[-7497.4,-470.5,12.8]
    ].map(([x,z,h],i)=>({x,z,h,kind:[2,0,1,1,0][i%5],angle:Math.abs(x+z)%Math.PI}))
    left=-16.721
    right=18.211
    near=-15.419
    far=15.518
  }
  const mid=(left+right)*.5
  reserve(frame.at(mid,near),frame.at(mid,far),right-left)
  const rear={x:d.x+d.nx*2.364,z:d.z+d.nz*2.364}
  // Continuous impervious surface between the shop and the island.
  const length=Math.hypot(rear.x-x,rear.z-z)
  const width=Math.min(12.49,Math.max(4.683,length*.613))
  if(length>.06)reserve(frame,rear,width)
  d.b.filling={x,z,angle,islands,osm,cap,left,right,near,far,rear,width,doorId:d.id}
  d.fuelPump=d.fuelPumps[0]
  w.sites.fuelStops.push(d)
}

function dispenserIndex(w,box){
  for(const [id,addr] of addresses){
    const d=w.doors[id]
    d.b.addr=addr
    for(const t of d.tenants)if(t.type==='fuel')t.addr=addr
  }
  // Split outlines caused by trimming the roads out of a mapped roof.
  // They are already modelled by the continuous, elevated canopy above.
  for(const id of [1996,12312,12442,21406,20404,20405]){
    const b=w.buildings[id]
    if(!b.doors.length)b.openShelter=b.forecourtRoof=true
  }
  // The mapped loop at AGZS 542 serves both sides of the dispenser.
  // It is not a private car park with an entrance arm.
  w.segments[29027].publicFuel=true
  w.sites.fuelStops=[]
  for(const id in fuelLayouts)depot(w,w.doors[id],box,fuelLayouts[id])
  // Leninsky 4 has an existing single-lane island in the coach-station
  // model. Use both actual cabinets without adding duplicate columns.
  const d=w.doors[2053],side=localFrame(d.x,d.z,Math.atan2(-d.nx,d.nz))
  d.fuelPumps=[8.885,13.079].map((u,i)=>{
    const p=side.at(u,.154)
    const bay=fuelBay(localFrame(p.x,p.z,side.angle+Math.PI*.5),0,0,1,i+1,4.32)
    bay.nozzle={...side.at(u,.469),y:1.287}
    return bay
  })
  d.fuelPump=d.fuelPumps[0]
  w.sites.fuelStops.push(d)
}
