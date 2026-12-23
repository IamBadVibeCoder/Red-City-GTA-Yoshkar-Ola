import {edge} from './blocks.js'
import {bayWidth,bayDepth} from './parking.js'

// Frontages are specified as edge numbers of the original footprints. Trim
// the setback to the available space before the first row of parked cars.
const frontage={
  forum:{0:4.091,1:3.819,2:3.681,3:3.683,5:4.419,24:3.172,25:3.469,26:3.492,
    27:3.522,28:3.629,29:4.756,30:5.247,31:4.691,32:4.094},
  essen:{7:5.4,15:8.16,17:4.7,19:5.8,26:4.7,28:5.4},
  market:{0:5.86,1:5.86,2:5.86,3:5.86},
  trade:{5:3.71,6:4.15,7:3.17},
  planet:{10:5.61,11:5.71,12:7.18,13:8,14:8,15:7.18,16:5.71,17:5.34},
  zelen:{0:5.8,1:5.8,2:5.8,3:4.37,9:4.561,10:4.4,11:6.62,12:5.61,
    13:5.8,14:5.8,15:5.8,16:5.8,17:5.8},
  services:{0:2.79,1:3.72,2:5.16,3:4.61,4:4.96,5:4.96},
  lenta:{1:4.521,2:6.821,3:4.134},
  coach:{0:7.4,1:4.782,2:4.062,3:9.94},
  fuel:{},
  kiosk:{}
}
// Door number, source name, façade edge, scene, span left and right of the
// door, paved depth and how many generic window rows the shop replaces.
const shops=[
  [1465,'7цветик',1,'flowers',4.53,3.18,3.683,1],
  [860,'Мир свадьбы',3,'bridal',6.253,6.258,4.752,1],
  [440,'Хорошие книги',1,'books',11.16,3.66,3.582,1],
  [1541,'Слобода',0,'garden',3.04,12.77,3.791,1],
  [2013,'Хлебница',5,'bakery',6,13.2,4.52,1],
  [1382,'Марифарм',0,'pharmacy',17,6.2,3.622,1],
  [676,'Магазин автозапчастей',8,'spares',11.012,11.331,4.536,1],
  [1876,'63 Колеса',3,'wheels',14.2,4.81,10.715,2],
  [739,'Шиномонтаж',5,'service',5.04,4.736,4.428,2],
  [1764,'Блин Бери',17,'crepe',3.097,3.152,3.222,1],
  [1853,'Йошкар-Ола 425200',1,'post',14.641,6.201,7.852,2],
  [2149,'Магнит',5,'magnit',8.224,14.125,4.849,1],
  [969,'Подкогольная',4,'pod',5.742,7.548,2.732,2],
  [1185,'СДЭК',15,'parcel',4.04,6.715,5.854,2],
  [1209,'СДЭК',7,'collect',7.591,8.137,3.126,1],
  [7466,'Альфа-Банк',0,'alpha',8,8,4.184,2],
  [455,'ВТБ',9,'library',22.64,7.46,5.318,2],
  [2208,'ВТБ',6,'corner',8.67,7.602,5.778,1]
]

function shopBarriers(world,walls){
  for(const [a,b,r] of walls){
    const len=Math.hypot(a.x-b.x,a.z-b.z)
    const s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    world.layers.fixed.insert({s,r},a.x,a.z,b.x,b.z,r+5)
  }
}
// Both buildings have OSM height polygons covering the entire footprint.
// Retain the walkable boundary while drawing the actual low retail wing.
function projectParts(b,key){
  const post=key==='post',i=post?1:7
  b.volumes=b.parts.map((a,j)=>({
    ...b,p:a.p,h:a.h,levels:[post?3:14,post?2:1][j],
    type:post?'public':j?'retail':'apartments',
    color:post?(j?'#e4ad85':'#ebdbcc'):(j?'#d8cfc4':'#f4dbc3'),
    roofShape:'flat',showcase:j?{...b.showcase,i}:undefined,
    parts:[],doors:b.doors,porches:b.porches
  }))
}

function pavedStrip(layer,b,p,i,extent,cars){
  const e=edge(p,i)
  let depth=extent
  for(const q of cars){
    const dx=Math.cos(q.yaw),dz=Math.sin(q.yaw)
    const cosine=Math.abs(dx*e.nz-dz*e.nx),sine=Math.abs(dx*e.nx+dz*e.nz)
    const x=q.x-e.x,z=q.z-e.z,u=x*e.nz-z*e.nx
    const radius=(bayWidth*cosine+bayDepth*sine)*.5
    if(u< -radius-1.6||u>e.length+radius+1.6)continue
    const v=x*e.nx+z*e.nz-(bayDepth*cosine+bayWidth*sine)*.5
    if(v>.389&&v<depth+.14)depth=v-.14
  }
  // The trade pair has four square corners. Its short aprons meet the
  // front and rear paving continuously, including the tree exclusion.
  const pad=b.tract?3.68:Math.min(depth*.435,1.43)
  const a=e.point(-pad,depth*.5),c=e.point(e.length+pad,depth*.5)
  const strip={a,b:c,depth,dx:e.nz,dz:-e.nx,len:e.length+pad*2}
  b.shopWalks.push(strip)
  layer.insert(strip,a.x,a.z,c.x,c.z,depth*.5+3)
}
export function frontageIndex(world,Layer){
  const layer=world.layers.frontage=new Layer()
  for(const [id,name,i,key,left,right,depth,floors] of shops){
    const d=world.doors[id]
    if(d?.tenants[0]?.name!==name||i>=d.b.p.length/2)continue
    const b=d.b,e=edge(b.p,i)
    if(e.nx*d.nx+e.nz*d.nz<.96)continue
    const u=(d.x-e.x)*e.nz-(d.z-e.z)*e.nx
    const a=e.point(Math.max(0,u-left)),c=e.point(Math.min(e.length,u+right))
    b.showcase={d,i,key,lo:Math.max(-left,-u),hi:Math.min(right,e.length-u),u,floors}
    d.showcase=true
    b.shopWalks=[]
    const cars=world.near(d.x,d.z,left+right+depth+10,'parking')
    pavedStrip(layer,b,[a.x,a.z,c.x,c.z],0,depth,cars)
    const at=(x,z)=>e.point(u+x,z)
    if(key==='alpha'){
      b.volumes=[]
      for(const entry of b.doors)if(entry.alternate===d.id)entry.showcase=true
      pavedStrip(layer,b,b.p,2,4.683,cars)
    }
    if(key==='library'){
      const podium=world.buildings[28872]
      if(podium?.p[0]===2287.6)podium.volumes=[]
      pavedStrip(layer,b,b.p,8,4.39,cars)
    }
    if(key==='pharmacy')for(const j of [1,2,3,4])pavedStrip(layer,b,b.p,j,2.73,cars)
    if(key==='crepe')for(const j of [0,1,2,15,16,18])pavedStrip(layer,b,b.p,j,2.781,cars)
    if(key==='post'||key==='magnit')projectParts(b,key)
    if(key==='post'){
      shopBarriers(world,[...[1.745,3.041].map(x=>[at(x,.745),at(x,7.853),.038]),
        ...[-1.874,1.874].map(x=>[at(x,.117),at(x,1.37),.169])])
    }
    if(key==='pod')shopBarriers(world,[[at(1.267,1.945),at(6.981,1.945),.048]])
  }
  for(const b of world.buildings){
    const walks=b.tract?{0:7.13,1:3.66,2:4.29,3:3.68}:
      b.kirov?{0:3.86,2:3.27,3:3.31,5:3.76}:frontage[b.retailCentre||b.branch]
    if(!walks)continue
    b.shopWalks=[]
    const cars=world.near(b.x,b.z,Math.hypot(b.right-b.left,b.bottom-b.top)*.5+17,'parking')
    if(b.retailCentre==='essen'){
      // One continuous paved route under the canopy, aligned with the car
      // park. The two slightly angled door jambs would leave a wedge of grass.
      const e=edge(b.p,19),a=e.point(e.length,-17.94),c=e.point(e.length+10.66,-17.94)
      pavedStrip(layer,b,[a.x,a.z,c.x,c.z],0,23,cars)
    }
    if(b.forecourt)pavedStrip(layer,b,b.forecourt,0,b.forecourtDepth||8.589,cars)
    for(const i in walks)pavedStrip(layer,b,b.p,+i,walks[i],cars)
  }
}

export function retailWalk(world,x,z,padding=0){
  for(const s of world.layers.frontage.at(x,z)){
    const dx=x-s.a.x,dz=z-s.a.z,u=dx*s.dx+dz*s.dz
    if(u< -padding||u>s.len+padding)continue
    if(Math.abs(dz*s.dx-dx*s.dz)<=s.depth*.5+padding)return true
  }
  return false
}
