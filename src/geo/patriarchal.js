import {ballroom} from './clock.js'
import {localFrame,clearanceTools,awning} from './civic-square.js'
import {listedBranches} from './branches.js'

export const theatreFrame=localFrame(1125.58,-309.13,.356)
export const byPavilion=(x,z)=>x>971&&x<990&&z> -381&&z< -366||x>984&&x<1001&&z> -385&&z< -367||
  x>1170&&x<1198&&z> -324&&z< -307||
  x>1263&&x<1289&&z> -284&&z< -267||x>1299&&x<1316&&z> -249&&z< -225
export const coffeeLine=localFrame(1172.9,-320.7,Math.atan2(8.2,22))

// The upper profile is separate from the ground outline. In particular,
// the projecting white vestibule has a lower ceiling than the main wall.
export function theatreTop(x,z){
  const f=theatreFrame
  const u=(x-f.x)*f.c+(z-f.z)*f.s,d=(z-f.z)*f.c-(x-f.x)*f.s
  if(d>.14&&Math.abs(u)<3.653)return 3.965
  function crown(a,t,r,h,pitch){
    const l=Math.hypot(u-a,d-t)
    return l<r+.32?h+pitch*Math.max(0,1-l/(r+.234)):0
  }
  let height=12.363
  if(d>-7.5&&Math.abs(u)<9.36)height=Math.max(14.445,16.794-1.228*Math.abs(u))
  if(d< -35.98&&d> -47.06&&Math.abs(u)<12.353)
    height=Math.max(height,29.085-.62*Math.abs(u+.219))
  if(d< -9.281&&d> -18.187&&u>12.581&&u<21.298)height=21.667
  if(d< -29.924&&d> -36.667&&Math.abs(u)>7.19&&Math.abs(u)<11.632)height=21.606
  if(d< -34.259)height=Math.max(height,13.218)
  if(d< -34.219&&d> -39.84&&u>18.088)height=18.491
  if(d< -51.003&&(u< -14.121||u>12.736))height=18.452
  return Math.max(height,
    crown(-9.327,-1.078,2.091,15.502,2.319),crown(8.291,-1.284,2.298,15.503,2.417),
    crown(-15.284,-16.94,2.363,21.714,10.403),crown(-22.673,-35.431,1.927,18.603,10.451),
    crown(16.875,-13.737,3.223,26.328,3.602),crown(-11.364,-29.925,2.063,21.696,3.717),
    crown(11.364,-29.925,2.063,21.696,3.717))
}

export function prepareSquare(data){
  const puppet=data.buildings[29742],coffee=data.buildings[13300]
  if(puppet?.p[0]===1114.5&&puppet?.parts?.length===39){
    puppet.puppet=true
    puppet.doors[0].noGlass=true
  }
  if(coffee?.p[0]===1194.9&&coffee.p.length===8){
    Object.assign(coffee,{coffeeHouse:true,h:8.946,roofHeight:2.739})
  }
}
export function squareCoffee(w,contains){
  const b=w.buildings[13300]
  if(!b?.coffeeHouse||b.doors[0]?.id!==1603)return []
  garden(w,contains)
  shoppingWing(w)
  const branches=listedBranches(w,contains,[
    ['Кофевилль','cafe','coffeeville',[[13300,b.addr,3,11.89714]]],
    ['Пол-неба','cafe','pol-neba',[[13300,b.addr,3,18.92676],[12464,'улица Баумана, 16',1451]]]
  ])
  branches.push(...restaurant(w,contains))
  // Two additional public entrances in OSM, near the centre and the
  // eastern end of the arcade. The tenant-to-door mapping is approximate.
  for(const d of b.doors.slice(1)){
    const i=b.porches.findIndex(p=>Math.hypot(p.x-d.x,p.z-d.z)<.014)
    if(i<0)continue
    b.porches.splice(i,1)
    d.source='osm'
    delete d.estimated
  }
  const {steps,barrier,post}=clearanceTools(w)
  post(coffeeLine.at(21.398,4.345),.311,1.175)
  for(const d of b.doors){
    steps(d,1.311,.582,4,1.835,3.126)
    d.noGlass=true
  }
  for(const [a,z] of [[.078,3.612],[6.341,10.529],[13.252,17.578],[20.283,23.406]]){
    // The capsule covers both ends of the low plinth. End it at the
    // handrails instead of projecting the round caps into the stairs.
    barrier(coffeeLine.at(a+.72,1.092),coffeeLine.at(z-.72,1.092),.756,.634)
  }
  const d=w.buildings[23647]
  if(d?.addr==='набережная Брюгге, 1'){
    // One uninterrupted flight, registered once per wing. Each door
    // still has its own approach axis, landing position and destination.
    for(const n of [1,2]){
      const group=d.doors.filter(p=>p.lyceum===n)
      if(group.length!==(n===1?3:2))continue
      const center=group.reduce((p,d)=>({x:p.x+d.x/group.length,z:p.z+d.z/group.length}),{x:0,z:0})
      const {nx,nz}=group[0],origin={...center,nx,nz}
      const half=n===1?7.017:4.553
      steps(origin,half,.867,6,1.692,3.471)
      for(const entrance of group){
        const {x,z}=entrance
        entrance.stairs={...origin.stairs,x,z,porch:entrance,at:(u,d)=>({x:x+nz*u+nx*d,z:z-nx*u+nz*d})}
      }
    }
  }
  return branches
}

// A continuous belt of deciduous trees behind the square is visible
// from the river. Trunks are estimated on mapped grass only, avoiding
// access roads and actual parking places. Both LODs share this list.
function garden(w,contains){
  const trees=w.sites.theatreTrees=[]
  for(const [id,x,z,u,v,count] of [
    [1945,1029.8,-461.064,1101.3,-434.687,10],
    [1944,1129.12,-421.94,1183.97,-401.892,9],
    [3764,1189.451,-393.513,1224.916,-390.494,6],
    [3764,1180.771,-352.892,1188.021,-373.772,4]
  ]){
    const patch=w.areas[id]
    if(patch?.type!=='grass')continue
    for(let i=0;i<count;i++){
      const t=i/(count-1),a=x+t*(u-x),b=z+t*(v-z)
      if(!contains(a,b,patch)||w.structural(a,b,.76)||w.parkingLane(a,b,.86))continue
      const road=w.nearest(a,b,24)
      if(road&&road.d<road.s.r.width*.5+1.4)continue
      const k=(i*17+id*13)%31
      trees.push({x:a,z:b,h:10.781+k*.163,kind:k%3,angle:i*.82+id%5})
    }
  }
}

function shoppingWing(w){
  const building=w.buildings[29736]
  if(building?.addr!=='Царьградский проспект, 37')return
  const side=(i)=>localFrame(building.p[i*2],building.p[i*2+1],
    Math.atan2(building.p[i*2+3]-building.p[i*2+1],building.p[i*2+2]-building.p[i*2]))
  // These upper walls overhang the base only slightly. Model them in
  // the existing overhead collision layer without closing ground exits.
  awning(w,side(17),0,16.51,-9.285,.373,6.17,13.512)
  for(const [i,l,r,h] of [[18,0,16.92,7.194],[19,0,7.8,7.194],[19,7.8,21.256,8.292],
    [20,0,5.18,8.292],[20,5.18,21.642,7.194],[20,21.642,27.445,8.882],
    [21,.907,23.618,7.194],[21,23.618,28.92,8.292]]){
    awning(w,side(i),l,r,-.644,.38,6.171,h)
  }
  for(const d of building.doors)if([2088,2089,2091,2092].includes(d.id)){
    d.noGlass=true
    const f=localFrame(d.x,d.z,Math.atan2(-d.nx,d.nz))
    awning(w,f,-2.433,2.433,.197,1.52,2.961,3.459)
  }
}

// The former street name persists on two POI records. Keep their POI
// indices, correct the shared address, and put the existing restaurant
// entrance under the middle of the three upper windows.
function restaurant(w,contains){
  const d=w.doors[2090]
  if(d?.b.id!==29736||d.b.addr!=='Царьградский проспект, 37')return []
  const {move,steps,reserve}=clearanceTools(w)
  const {x,z,angle,u}=ballroom
  const p=localFrame(x,z,angle).at(u,0)
  const f=localFrame(p.x,p.z,angle)
  for(const door of d.b.doors)for(const t of door.tenants)t.addr=d.b.addr
  move(d,f)
  d.noGlass=true
  steps(d,2.095,1.192,8,2.083,4.499)
  reserve(f.at(0,.382),f.at(0,5.052),4.72)
  awning(w,f,-1.437,1.437,0,.679,3.546,4.606)
  return listedBranches(w,contains,[['Лудо','restaurant','ludo',[[d.b.id,d.b.addr,d.id]]]])
}

// Municipal visitor centre on the east bank. Reuse its original POI,
// preserving the position on the map and all existing door identifiers.
export function visitorCentre(w,contains){
  const b=w.buildings[30198]
  if(b?.p[0]!==974.5||b.doors.length)return
  const t=w.layers.pois.at(979.3,-378.7).find(t=>t.type==='information'&&contains(t.x,t.z,b))
  if(!t)return
  const f=localFrame(974.5,-373.8,Math.atan2(-1.5,12.8))
  const p=f.at(10.764,0)
  const d={id:w.doors.length,...p,nx:-f.s,nz:f.c,b,noGlass:true,estimated:true,tenants:[t]}
  b.addr='Патриаршая площадь'
  b.name='Туристско-информационный центр'
  b.h=4.439
  b.color='#704538'
  b.roof='#512e24'
  Object.assign(t,{name:b.name,addr:b.addr,building:b.id,estimated:true,source:'i-ola-visit'})
  b.doors.push(d)
  w.doors.push(d)
  w.layers.doors.insert(d,p.x,p.z)
  const {post,steps,reserve}=clearanceTools(w)
  steps(d,1.386,.286,2,1.867,2.486)
  reserve(f.at(.2,2.026),f.at(12.633,2.026),4.278)
  const pots=[]
  for(const [u,v] of [[.935,3.737],[.935,.939],[7.661,.939],[7.661,3.737]]){
    const p=f.at(u,v)
    pots.push({u,v})
    post(p,.427,1.836)
  }
  for(const [u,v,a] of [[.935,2.348,Math.PI*.5],[7.661,2.348,Math.PI*1.5],[4.326,.801,0]]){
    const bench={...f.at(u,v),angle:f.angle+a}
    w.benches.push(bench)
    w.layers.benches.insert(bench,bench.x,bench.z)
  }
  b.visitorCentre={pots}
  if(w.coverage){
    w.coverage.entrances++
    w.coverage.named++
  }
}
