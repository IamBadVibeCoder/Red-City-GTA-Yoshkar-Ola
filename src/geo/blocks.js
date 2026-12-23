import { housePlots } from './plots.js'
import { indexingMirny } from './arches.js'
// Measured façade edges for the boulevard. Each start vertex belongs to the
// street or courtyard elevation on which a stairwell meets the ground.
// Counts come from housing listings. Unverified door numbers are left blank.
const wings = [
  [5,2362.3,-420,[[25,1],[29,1],[33,1],[42,1],[46,1],[50,1]]],
  [3,2495.8,-427.9,[[0,5],[2,1]]],
  [3,2487.9,-411,[[5,2]]],
  [6,2534.1,-497.6,[[3,5],[4,2],[1,1]]],
  [8,2376.3,-551.8,[[3,5],[2,1]]],
  [4,2703.65,-573.18,[[2,2]]],
  [4,2560.9,-718.9,[[2,1],[3,2]]],
  [4,2733.5,-660,[[4,1]]]
]
export function edge(p, i) {
  const x = p[2*i], z = p[2*i+1]
  const x2 = p[(2*i+2)%p.length], z2 = p[(2*i+3)%p.length]
  const length = Math.hypot(x2-x, z2-z)
  const dx = (x2-x)/length, dz = (z2-z)/length
  return {x,z,length,angle:Math.atan2(dz,dx),nx:-dz,nz:dx,
    point:(u,d=0)=>({x:x+u*dx-d*dz, z:z+u*dz+d*dx})}
}

export function residential(world,b,porch,distance) {
  const {nx,nz,ref}=porch
  const x=porch.x+distance*nx, z=porch.z+distance*nz
  if (world.blocked(x,z,.49) || world.blocked(x+nx*2,z+nz*2,.55)) return
  const label=ref?'Подъезд № '+ref:'Подъезд'
  const d={x,z,nx,nz,b,id:world.doors.length,extra:true,tenants:[],label,theme:'residential',porch}
  world.doors.push(d)
  b.doors.push(d)
  world.layers.doors.insert(d,x,z)
  return d
}

export function* stairwells(world,align) {
  for (const b of world.buildings) {
    for (const p of b.porches) {
      // A substantial fraction of entrance=* points are commercial doors,
      // schools or fire escapes. Never turn those into apartment lobbies.
      if (p.type==='shop' || p.type==='emergency') continue
      if (!/^(apartments|dormitory|residential)$/.test(b.type) &&
          !(b.type==='yes' && (b.year || p.type==='staircase'))) continue
      residential(world,b,p,.92)
    }
  }
  world.sites.boulevard=[]
  world.sites.garden=[]
  for (const [number,x,z,sides] of wings) {
    const addr='бульвар Ураева, '+number
    const b=world.layers.buildings.at(x,z).find(b=>b.addr===addr && Math.hypot(b.p[0]-x,b.p[1]-z)<.1)
    if (!b) continue
    b.boulevard=number
    world.sites.boulevard.push(b)
    if(number===6)gardenFence(world)
    if (b.porches.length) continue
    for (const [i,n] of sides) {
      const wall=edge(b.p,i)
      for (let k=0;k<n;k++) {
        const u=(k+.5)*wall.length/n
        const {nx,nz}=wall
        const p={...wall.point(u),nx,nz,i,u,estimated:true}
        const stairs=number===5
        residential(world,b,p,stairs?2.36:1.55)
        if (!stairs) continue
        const a=wall.point(u-1,.88), c=wall.point(u+1,.88)
        const s={a,b:c,dx:nz,dz:-nx,len:2}
        world.layers.fixed.insert({s,r:.61,uraeva5:true},a.x,a.z,c.x,c.z,6)
      }
    }
  }
  indexingMirny(world)
  yield* additionalStairwells(world)
  yield* housePlots(world,align)
  civicCenters(world)
}

// Front garden at the corner of the ground-floor kindergarten.
function gardenFence(world){
  const run=[[2440.3,-524.23],[2414.18,-533.18],[2426.12,-567.86]]
  for(let i=1;i<run.length;i++){
    const [x,z]=run[i-1],[u,v]=run[i],len=Math.hypot(u-x,v-z)
    const s={a:{x,z},b:{x:u,z:v},len,dx:(u-x)/len,dz:(v-z)/len}
    world.sites.garden.push(s)
    world.layers.fixed.insert({s,r:.091},x,z,u,v,6)
  }
}

// Only apartment blocks with a specific OSM type or an independent housing
// registry match are candidates. Prefer a long facade beside a service road.
// No flat numbers or entrance numbers are inferred from the length.
function* additionalStairwells(world) {
  let indexHouse=0
  for(const b of world.buildings){
    if(!(indexHouse++%340))yield indexHouse*2>world.buildings.length?54:53
    if(b.boulevard||b.porches.length||b.doors.some(d=>d.mapped&&d.ref||d.theme==='residential'))continue
    if(b.type!=='apartments'&&!(b.year||b.structure))continue
    if(b.name&&!/общежитие|жилой дом|жк /i.test(b.name))continue
    if(b.h<3.41||b.h>80)continue
    const candidates=[]
    for(let i=0;i<b.p.length/2;i++) {
      const wall=edge(b.p,i)
      if(wall.length<5.64)continue
      const mid=wall.point(wall.length*.50,5.1)
      if(world.blocked(mid.x,mid.z,.48))continue
      const road=world.nearest(mid.x,mid.z,34)
      const aligned=road?Math.abs(road.s.dx*wall.nz-road.s.dz*wall.nx):0
      const weight=road?.s.r.type==='service'?19:road?.s.r.type==='residential'?9:0
      const score=Math.min(wall.length,95)*.93+weight+aligned*13-(road?.d??37)
      candidates.push({wall,i,score})
    }
    candidates.sort((a,b)=>b.score-a.score)
    for(const {wall,i} of candidates){
      // Preserve the original three identifiers at their nearest stairwells.
      // Insert the fourth link only after the rest of the city is indexed.
      if(b.id===1349&&b.addr==='Полевая улица, 3'&&b.year===1990&&i===2){
        b.polevaya=true
        for(const n of [1,2,4])polevayaDoor(world,b,n)
        break
      }
      const count=Math.max(1,Math.min(7,Math.round(wall.length/23)))
      const {nx,nz}=wall
      for(let j=0;j<count;j++){
        for(const shift of [0,-2.16,2.16,-4.32,4.32,-6.48,6.48]){
          const u=(j+.5)*wall.length/count+shift
          if(u<1.78||wall.length-u<1.78)continue
          const p={...wall.point(u),nx,nz,i,u,estimated:true}
          if(world.layers.doors.at(p.x,p.z).some(d=>(p.x-d.x)**2+(p.z-d.z)**2<21))continue
          if(world.clearance(p.x+nx*1.1,p.z+nz*1.1,.68)<5)continue
          if(world.blocked(p.x+nx*1.819,p.z+nz*1.819,.57))continue
          if(residential(world,b,p,.956)){
            b.porches.push(p)
            break
          }
        }
      }
      if(b.porches.length)break
    }
  }
}

// A photograph of the refurbished centre shows the entrance in the
// recessed glazed bay. Replace only the *estimated* side-wall position.
export function alignCivic(b) {
  if(b.name==='Туристско-информационное бюро'&&b.p[0]===-559&&b.p[1]===1289.6){
    b.branch='kiosk'
    // On the opening-day photograph the rounded balconies at Sovetskaya
    // 174 are behind the entrance, placing it on the station-facing wall.
    const d=b.doors.find(d=>!d.mapped)
    if(d){
      const e=edge(b.p,3)
      Object.assign(d,e.point(e.length*.5),{nx:e.nx,nz:e.nz})
      const a=e.point(e.length*.5-6.25,-15.685),c=e.point(e.length*.5+19.354,-15.685)
      b.forecourt=[a.x,a.z,c.x,c.z]
      b.forecourtDepth=22.706
    }
  }
  // For large retail halls two levels do not correspond to the default
  // two residential storeys. Retain the original number of levels.
  if(b.name==='Эссен'&&b.addr==='улица Кирова, 6'&&b.p.length===90){
    b.retailCentre='essen'
    // The parking entrance is one covered forecourt. The narrow parallel
    // fingers are outlines of the entrance lanes, not two full-height wings.
    // Keep both outer piers and the original door jambs (vertices 36, 37).
    b.p=[...b.p.slice(0,42),...b.p.slice(44,46),...b.p.slice(72)]
    if(b.h===6.8)b.h=14.264
  }
  if(b.name==='Форум'&&b.addr==='улица Карла Маркса, 99'&&b.p.length===66){
    b.retailCentre='forum'
    if(b.h===9.9)b.h=13.414
    const d=b.doors.find(d=>!d.mapped)
    if(d){
      // The public entrance is in the curved glass façade towards the
      // intersection, under the central letter of the roof sign.
      const e=edge(b.p,30)
      Object.assign(d,e.point(e.length*.5),{nx:e.nx,nz:e.nz})
    }
  }
  if(b.name==='Центральный рынок'&&b.addr==='Первомайская улица, 115'&&b.p.length===8){
    b.retailCentre='market'
    if(b.h===6.8)b.h=11.916
  }
  if(b.name==='Дом торговли'&&b.addr==='Первомайская улица, 113'&&b.p.length===16)b.retailCentre='trade'
  if(b.name==='Дом Быта'&&b.addr==='Красноармейская улица, 43'&&b.p.length===26&&b.parts?.length===5){
    b.retailCentre='services'
    // Elevations scaled from the two street fronts, not a 3.1 m
    // residential default. Keep the low wings separate from the tower.
    const heights=[18.25,4.35,4.35,8.48,9.43]
    b.parts.forEach((v,j)=>{v.h=heights[j]})
    b.h=heights[0]
  }
  if(b.name==='Лента'&&b.addr==='улица Логинова, 10'&&b.p.length===8){
    b.retailCentre='lenta'
    if(b.h===6.8)b.h=8.62
  }
  if(b.name==='Планета'&&b.addr==='улица Баумана, 16'&&b.p.length===42){
    b.retailCentre='planet'
    if(b.h===13)b.h=17.85
  }
  if(b.name==='Zelen'&&b.addr==='Красноармейская улица, 119'&&b.p.length===36){
    b.retailCentre='zelen'
    b.h=Math.max(b.h,...(b.parts||[]).map(part=>part.h))
  }
  if(b.name!=='Центр досуга и культуры'||b.p[0]!==-5389.9||b.p[1]!==95.1)return
  const d=b.doors.find(d=>!d.mapped)
  if(!d)return
  b.civic='culture'
  const f=edge(b.p,9)
  Object.assign(d,f.point(f.length*.5),{nx:f.nx,nz:f.nz})
}

// Keep one canonical link to each tenant. Extra public entrances point at
// the same business and follow all pre-existing IDs, including residences.
export function retailEntries(world){
  for(const b of world.buildings){
    if(!b.retailCentre)continue
    const door=b.doors.find(d=>d.tenants.some(t=>t.name===b.name&&t.type!=='cafe'))
    const tenant=door?.tenants.find(t=>t.name===b.name&&t.type!=='cafe')
    if(!tenant)continue
    const candidates=b.porches.filter(p=>p.type!=='emergency')
    // Both glazed corners have an entrance in the photographs. Positions
    // are estimates on the OSM polygon, not surveyed entrance nodes.
    if(b.retailCentre==='planet'||b.retailCentre==='zelen'){
      const e=edge(b.p,b.retailCentre==='planet'?13:16)
      if(b.retailCentre==='planet'){
        const f=edge(b.p,14),a=Math.atan2(e.nx+f.nx,e.nz+f.nz)
        candidates.push({...e.point(e.length),nx:Math.sin(a),nz:Math.cos(a),estimated:true})
      }else candidates.push({...e.point(e.length*.5),nx:e.nx,nz:e.nz,estimated:true})
    }
    for(const p of candidates){
      if(b.doors.some(d=>Math.hypot(d.x-p.x,d.z-p.z)<3.097))continue
      const {nx,nz}=p,x=p.x+.943*nx,z=p.z+.943*nz
      if(world.blocked(x,z,.49)||world.blocked(x+nx*2,z+nz*2,.55))continue
      const d={x,z,nx,nz,id:world.doors.length,b,tenants:[],label:b.name,theme:'mall',
        extra:true,retailEntry:{door,tenant,p}}
      world.doors.push(d)
      world.layers.doors.insert(d,x,z)
      b.doors.push(d)
    }
  }
}

function civicCenters(world) {
  function post(x,z,r) { world.layers.fixed.insert({x,z,r},x,z,x,z,5+r) }
  const lights=world.sites.civicLamps=[]
  const culture=world.layers.buildings.at(-5354,82).find(b=>b.civic==='culture')
  if(culture){
    world.sites.culture=culture
    // OSM node 9762257980, fountain on Yubileynaya Square.
    const fountain=world.sites.fountain={x:-5320.294,z:81.931,r:3.18}
    post(fountain.x,fountain.z,fountain.r)
    const canopies=world.sites.canopies=[]
    for(const bench of world.near(fountain.x,fountain.z,11,'benches')){
      const dx=bench.x-fountain.x,dz=bench.z-fountain.z
      if(Math.hypot(dx,dz)>10)continue
      const angle=Math.atan2(-dx,dz)
      bench.angle=angle
      const x=bench.x-.56*Math.sin(angle),z=bench.z+.56*Math.cos(angle)
      canopies.push({x,z,angle})
      for(const k of [-1,1])post(x+Math.cos(angle)*1.449*k,z+Math.sin(angle)*1.449*k,.133)
    }
    for(const x of [-5314.67,-5333.08,-5343.14])for(const dir of [-1,1]){
      const z=81.931+dir*11.431
      post(x,z,.142)
      lights.push({x,z,y:3.78,square:true})
    }
  }
  for(const [x,z,id,i,theme,label] of [[-628,1342,'station',13,'station','Вокзал Йошкар-Ола'],
    [-5260.5,103,'hall',13,'townhall','Администрация Медведевского района']]) {
    const b=world.layers.buildings.at(x,z).find(o=>o.p[0]===x&&o.p[1]===z)
    if(!b)continue
    const front=edge(b.p,i)
    const {nx,nz}=front
    const extra=id==='hall'?2.31:1.04
    const entry=front.point(front.length*.5,extra)
    if(world.blocked(entry.x,entry.z,.5))continue
    b.civic=id
    world.sites[id]=b
    const d={...entry,nx,nz,b,id:world.doors.length,extra:true,tenants:[],label,theme}
    world.doors.push(d);b.doors.push(d)
    world.layers.doors.insert(d,d.x,d.z)
    if(id==='hall'){
      post(-5270.3,71,.659)
      for(const u of [-5.64,-2.14,2.14,5.64]){
        const v=front.point(front.length*.5+u,2.19)
        post(v.x,v.z,.399)
      }
    }else{
      const benches=world.sites.railBenches=[]
      const pots=world.sites.stationPots=[]
      for(const facade of [front,edge(b.p,3)]){
        const city=facade===front
        const local=(u,d)=>facade.point(facade.length*.5+u,d)
        for(const u of city?[-24.5,-8.56,8.56,24.5]:[-73,-56.5,-33,-17,-5.89,5.89,17,33,60,78,92,109,126]){
          const p=local(u,city?2.287:Math.abs(u)<40?2.914:Math.max(3,3.65+u*.013))
          if(world.blocked(p.x,p.z,.412))continue
          post(p.x,p.z,.149)
          lights.push({...p,y:3.769,angle:facade.angle,platform:!city})
        }
        for(const u of city?[-15.46,15.46]:[-61,-27,-12,12,27,64,87,104]){
          const p=local(u,city?1.616:Math.abs(u)<40?2.654:3.82+u*.013)
          if(world.blocked(p.x,p.z,1.049))continue
          p.angle=facade.angle+Math.PI
          benches.push(p)
          world.layers.benches.insert(p,p.x,p.z)
        }
        for(const u of [-28.417,-4.88,4.88,28.417]){
          const p=local(u,city?1.671:1.324)
          if(world.blocked(p.x,p.z,.568))continue
          post(p.x,p.z,.52)
          pots.push(p)
        }
      }
    }
  }
}

// Append after every legacy ID. The west and parking-lot entrances share
// one floor plan, checkout state and inventory.
export function hypermarketEntrance(world){
  const b=world.buildings[12656]
  if(b?.retailCentre!=='lenta')return
  const door=b.doors.find(d=>d.tenants.some(t=>t.type==='supermarket'&&t.name===b.name))
  if(!door)return
  const tenant=door.tenants.find(t=>t.type==='supermarket')
  const e=edge(b.p,2),{nx,nz}=e
  const p={...e.point(e.length/2+4.19),nx,nz,estimated:true}
  const {x,z}=e.point(e.length/2+4.19,.943)
  if(world.blocked(x,z,.49)||world.blocked(x+nx*2,z+nz*2,.55))return
  const d={x,z,nx,nz,b,id:world.doors.length,tenants:[],label:'Лента · с парковки',theme:'mall',
    extra:true,retailEntry:{door,tenant,p},alternate:door.id,exitLabel:'К большой парковке',mainHall:true}
  door.exitLabel='К боковому входу'
  b.mainHall=d
  b.doors.push(d)
  world.doors.push(d)
  world.layers.doors.insert(d,x,z)
}

function polevayaDoor(world,b,n){
  const i=2,e=edge(b.p,i),u=e.length*(n-.5)/4
  const p={...e.point(u),nx:e.nx,nz:e.nz,i,u,stairNo:n,estimated:true}
  const d=residential(world,b,p,.956)
  if(d){
    d.label='Подъезд № '+n
    b.porches.push(p)
  }
}
export function courtyardDoors(world){
  const house=world.buildings[1349]
  if(house?.polevaya)polevayaDoor(world,house,3)
  const door=world.doors[1723]
  if(door?.tenants?.[0]?.name!=='ReLab'||door.b.id!==18598)return
  const b=door.b,e=edge(b.p,1),p=b.porches[0]
  if(!p||e.length<20)return
  const d={x:p.x+p.nx*.704,z:p.z+p.nz*.704,nx:p.nx,nz:p.nz,id:world.doors.length,b,tenants:[],label:'ReLab',theme:'bar',
    extra:true,retailEntry:{door,tenant:door.tenants[0],p},alternate:door.id,exitLabel:'Главный вход'}
  door.exitLabel='Боковой вход'
  b.relab=true
  b.h=7.94
  b.roofHeight=2.981
  world.doors.push(d)
  world.layers.doors.insert(d,d.x,d.z)
  b.doors.push(d)
}
