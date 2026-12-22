import {nearArena,inBowl} from './druzhba.js'
import {plantedCourts} from './canopy43.js'
import {onBoulevard} from './chavayn.js'
import {wheelClearance} from '../geo/wheel.js'
import {recreationClearance,spruceRows} from '../geo/recreation.js'
import {contains,along} from '../geo/index.js'
import {random,clamp} from '../render/mesh.js'
import opening from '../render/uraeva.json' with {type:'json'}

const autumn=[0,2,0,1,2,1,2,0,0,1]
const aviationTrees=[
  [3342.6,343.3,9.3,0],[3345.1,350.6,7.9,1],[3351.5,354.1,10.8,2],
  [3370.6,350.3,8.5,0],[3374.7,353.8,9.2,1],[3336.5,335.1,7.8,2]
].map(([x,z,h,kind],i)=>({x,z,h,kind,angle:i*2.39}))
const houseTrees=[
  [433.55,185.39,7.67,1],[436.07,189.92,8.48,0],[445.77,192.57,7.67,2],[451.23,192.35,8.74,0],
  [435.89,184.91,2.38,2],[448.51,191.07,2.21,0],
  [418.88,-227.85,8.64,1],[415.41,-229.96,2.41,0],[412.14,-229.84,2.83,0],[410.79,-231.87,7.96,2],
  [293.79,-60.1,5.73,1]
].map(([x,z,h,kind],i)=>({x,z,h,kind,angle:i*2.39}))
export const inside=(a,x,z)=>x>a.left&&x<a.right&&z>a.top&&z<a.bottom&&contains(x,z,a)
const nearLane=(w,x,z,r)=>{
  if(w.sites?.chavaynAlley&&onBoulevard(x,z,r))return true
  if(w.sites?.sovietTrees&&x> -55&&x<85&&z>376&&z<451){
    const v=(z-406.5)*.93624-(x-6.5)*.35134
    if(Math.abs(v+8)<2.133+r)return true
  }
  if(recreationClearance(w,x,z,r))return true
  if(w.sites?.waterTower&&x>5135&&x<5303&&z> -2379&&z< -2231){
    const u=(x-5205.1)*.84566-(z+2295.6)*.53376
    const d=(z+2295.6)*.84566+(x-5205.1)*.53376
    if(u>=-48-r&&u<85+r&&Math.abs(d)<35+r)return true
  }
  if(w.sites?.parkway&&x>=1170&&x<=1460&&z>=-366&&z<=193){
    const v=(x-1308.4)*.93456+(z+31.4)*.35582
    const u=(z+31.4)*.93456-(x-1308.4)*.35582
    if(u>=-318&&u<=204&&v>=-12.31&&v<=4.38)return true
  }
  if(w.courtSurface?.(x,z,r)||w.rail?.(x,z,r)||w.ramp?.(x,z)||w.retailWalk?.(x,z,r)||w.parkingLane?.(x,z,r)||w.onTurnPad?.(x,z,r))return true
  for(const s of w.layers.segments.at(x,z)){
    const ax=x-s.a.x,az=z-s.a.z
    const t=clamp(s.dx*ax+s.dz*az,0,s.len)
    const gap=s.r.width*.5+r+(s.r.drive&&s.r.type!=='service'&&s.r.type!=='track'?1.68:0)
    if((ax-t*s.dx)**2+(az-t*s.dz)**2<gap**2)return true
  }
  return false
}
const inCentre=(x,z)=>x>738&&x<1335&&z>-411&&z<209
const isOpening=(x,z)=>x>2402&&x<2472&&z>-526&&z<-445
function paving(x,z){
  if(x>710&&x<779&&z> -64&&z< -2){
    const dx=x-752.575,dz=z+54.163
    const u=dx*.932591+dz*.360936,v=-dx*.360936+dz*.932591
    if(v>0&&v<39.17&&Math.abs(u)<21.61)return true
  }
  if(wheelClearance(x,z))return true
  if(x>=-5351&&x<=-5304&&z>=72&&z<=92)return true
  if(x>=-5292&&x<=-5250&&z>=61&&z<=116)return true
  const u=x+602,v=z-1358
  return Math.abs(.63*u+.777*v)<47.8&&Math.abs(.777*u-.63*v)<21
}
export function keepClear(w,areas,x,z,r){
  if(w.sites?.druzhba&&nearArena(x,z)&&inBowl(x,z))return false
  if(inCentre(x,z)||isOpening(x,z)||paving(x,z))return false
  if(nearLane(w,x,z,r)||w.structural(x,z,r))return false
  for(const d of w.layers.doors.at(x,z))if((x-d.x)**2+(z-d.z)**2<(r+2.6)**2)return false
  for(const a of areas)if(inside(a,x,z))return false
  return true
}
// These generated trunks clipped the edges of seven paved approaches.
// Filter the finished tile so all later random trees keep their positions.
const pavedWalks=new Map()
for(const [door,x,z] of [
  [1504,-4834.98,-518.57],
  [1596,-7965.31,526.41],
  [2802,-5318.97,-736.06],
  [4754,-5713.32,-196.14],
  [6496,-7076.61,-510.49],
  [7086,-7081.74,-639.42],
  [7798,-7965.63,538.82]
]){
  const key=Math.floor(x/128)*10000+Math.floor(z/128)
  if(!pavedWalks.has(key))pavedWalks.set(key,[])
  pavedWalks.get(key).push({door,x,z})
}
const cache=new WeakMap()
const insideTile=(i,j)=>(u,v)=>Math.floor(u/128)===i&&Math.floor(v/128)===j

// Both visitors to the simulation and render tiles use these positions.
// Placement checks only static geometry. Visiting another tile first must
// never change a tree's position or create a recursion through blocked().
export function forestTile(w,i,j){
  let tiles=cache.get(w)
  if(!tiles)cache.set(w,tiles=new Map())
  const id=i*10000+j
  if(tiles.has(id))return tiles.get(id)
  const within=insideTile(i,j),x=(i+.5)*128,z=(j+.5)*128
  const rng=random(x*227+z),rows=random(x*67813+z*2347)
  const catalogue=w.near(x,z,96,'areas')
  const woods=[],restricted=[]
  for(const a of catalogue){
    if(['forest','park','grass'].includes(a.type))woods.push(a)
    else restricted.push(a)
  }
  const plants=[]
  const gardens=[]
  if(x>3030&&x<3430&&z>182&&z<510)for(const p of w.sites?.pavlenkoPlants||[]){
    if(!within(p.x,p.z)||!keepClear(w,restricted,p.x,p.z,p.tree?1.8:.758))continue
    if(p.tree)plants.push({...p,site:'courtyard'})
    else gardens.push(p)
  }
  // The mapped halt at kilometre 92 lies in a break in the woodland
  // polygon. Both sides of the cutting are wooded in the autumn views.
  // Use the physical track, OSM paths and platform clearances to prune
  // the trees here, exactly as we do for the surrounding forest tiles.
  if(w.sites?.railFixtures&&Math.abs(x-7658.7)<209&&Math.abs(z-11341.2)<241){
    const bank=random(1958382)
    for(let i=0;i<60;i++)for(const side of [-1,1]){
      const t=(i-29)*4.49+bank()*2.442,d=side*(11.49+bank()*9.43)
      const px=7658.7+t*.695-d*.719,pz=11341.2+t*.719+d*.695
      const h=12.63+bank()*6.68,kind=side===1&&bank()>.28?3:autumn[Math.floor(bank()*10)]
      const angle=bank()*Math.PI
      if(within(px,pz)&&keepClear(w,restricted,px,pz,2.38))
        plants.push({x:px,z:pz,h,kind,angle,railSide:true})
    }
  }
  if(x>200&&x<565&&z> -320&&z<310)for(const t of houseTrees)if(within(t.x,t.z))plants.push(t)
  if(x>3200&&x<3520&&z>195&&z<505&&w.buildings?.[22155]?.cornerUtility)
    for(const t of aviationTrees)if(within(t.x,t.z)&&keepClear(w,restricted,t.x,t.z,1.35))plants.push(t)
  if(w.sites?.rinkTrees&&x>2140&&x<2430&&z>240&&z<527)
    for(const t of w.sites.rinkTrees)if(within(t.x,t.z))plants.push(t)
  if(w.sites?.leninCentreTrees&&x> -766&&x<668&&z>152&&z<619)
    for(const t of w.sites.leninCentreTrees)if(within(t.x,t.z))plants.push(t)
  if(w.sites?.chekhovaTrees&&x> -7632&&x< -7406&&z> -584&&z< -376)
    for(const t of w.sites.chekhovaTrees)if(within(t.x,t.z))plants.push(t)
  if(w.sites?.sovietTrees&&x> -166&&x<195&&z>267&&z<556)
    for(const t of w.sites.sovietTrees)if(within(t.x,t.z))plants.push(t)
  if(w.sites?.chavaynAlley&&x>89&&x<690&&z> -330&&z<105)
    for(const t of w.sites.chavaynAlley.trees)if(within(t.x,t.z))plants.push(t)
  // The mapped rows have priority over procedural roadside saplings.
  if(w.sites?.waterTower&&x>5040&&x<5390&&z> -2460&&z< -2150)
    for(const t of w.sites.waterTower.trees)if(within(t.x,t.z))plants.push(t)
  if(w.sites?.ruem&&x< -7860&&x> -8270&&z> -52&&z<534)for(const t of w.sites.ruem.trees)if(within(t.x,t.z))plants.push(t)
  if(w.sites?.parkway&&x>=1130&&x<=1510&&z>=-440&&z<=258)
    for(const t of w.sites.parkway.trees)if(within(t.x,t.z))plants.push(t)
  if(w.sites?.theatreTrees&&x>958&&x<1295&&z> -534&&z< -284)
    for(const t of w.sites.theatreTrees)if(within(t.x,t.z))plants.push(t)
  const occupied=(x,z,gap)=>plants.some(p=>(x-p.x)**2+(z-p.z)**2<gap**2)
  const add=(x,z,h,site='mapped',street)=>{
    if(w.riverBank?.(x,z))return
    // Keep the original kind for trunk collisions. The renderer can vary
    // the crown by habitat without changing the seeded placement stream.
    const tree={x,z,h,kind:autumn[Math.floor(rows()*10)],angle:rows()*Math.PI,site,street}
    plants.push(tree)
    return tree
  }
  for(const p of w.near(x,z,96,'trees'))if(within(p.x,p.z)&&!w.structural(p.x,p.z,.12)&&!nearLane(w,p.x,p.z,.18))
    add(p.x,p.z,7+rows()*6)
  // Trees only on uninterrupted stretches of verges. Their world-space
  // positions are shared by all quality levels, including while driving.
  for(const s of w.near(x,z,84,'segments')){
    if(!s.r.drive||s.r.bridge||s.r.passage||s.len<11||s.r.type==='service'||s.r.bareVerge)continue
    const local=random(s.id*39281)
    for(const dir of [-1,1]){
      const width=s.r.width*.5+3.1+local()*1.35
      for(let t=4.5+local()*6;t<s.len-3.5;t+=10+local()*6){
        const p=along(s,t,dir*(width+local()*.72))
        if(!within(p.x,p.z)||local()<.29||occupied(p.x,p.z,5.1))continue
        if(keepClear(w,restricted,p.x,p.z,1.02))add(p.x,p.z,6+rows()*7.8,'verge',s.r.name||s.id)
      }
    }
  }
  const built=w.near(x,z,68,'buildings').length>0
  const count=woods.length?135:built?36:4
  for(let i=0;i<count;i++){
    const px=x+(rng()-.5)*128,pz=z+(rng()-.5)*128
    const a=woods.find(o=>inside(o,px,pz))
    if(!a&&i>=(built?27:4)||a?.type==='grass'&&i>42)continue
    if(paving(px,pz)||nearLane(w,px,pz,1.12)||w.structural(px,pz,1.42)||occupied(px,pz,3.8))continue
    if(!a&&!keepClear(w,restricted,px,pz,1.24))continue
    if(a&&inCentre(px,pz)&&a.type==='grass'&&i>24)continue
    const tree=add(px,pz,(a?7:4.7)+rows()*7.1,a?.type||'yard')
    if(tree&&a?.type==='forest'&&Math.sin(px*.057+pz*.042)+Math.sin(.113*pz-.037*px)>.54){
      tree.kind=3
      tree.h*=1.24
    }
  }
  if(w.sites?.academic&&x> -229&&x<236&&z>117&&z<510)
    for(const t of w.sites.academic.trees)if(within(t.x,t.z))plants.push(t)
  if(w.sites?.centralPark)for(const p of spruceRows)if(within(p.x,p.z))plants.push({...p,kind:3})
  // The climb from the market has two different verges. The tall,
  // columnar row is on the south side. At the top the clipped avenue
  // is against the houses. Reuse trunk coordinates and the original RNG.
  if(x>2580&&x<3870&&z>1000&&z<1560){
    for(const tree of plants){
      if(tree.street!=='улица Лебедева'||tree.site!=='verge')continue
      const road=w.nearest(tree.x,tree.z,16,s=>s.r.name===tree.street&&s.r.type==='primary')
      if(!road||road.d<8)continue
      const south=tree.z>road.z
      if(tree.x>=2680&&tree.x<3370){
        if(south){
          tree.avenue='poplar'
          tree.h=12.4+tree.h*.387
          tree.kind=0
        }else if(tree.x>3080){
          tree.avenue='birch'
          tree.h+=2.1
        }
      }else if(!south&&tree.x>=3400&&tree.x<3640){
        tree.avenue='pollard'
        tree.h=4.61+tree.h*.318
      }
    }
  }
  if(x>2650&&x<3510&&z>781&&z<1410)for(const p of w.sites?.lebedevaPlants||[]){
    if(!within(p.x,p.z)||!keepClear(w,restricted,p.x,p.z,p.tree?1.641:.825))continue
    if(p.tree){
      if(!occupied(p.x,p.z,3.7))plants.push({...p,site:'courtyard'})
    }else gardens.push(p)
  }
  if(w.layers.suburbPlants)for(const p of w.near(x,z,91,'suburbPlants')){
    if(!within(p.x,p.z)||!keepClear(w,restricted,p.x,p.z,p.tree?1.641:.825))continue
    if(p.tree){
      if(!occupied(p.x,p.z,3.7))plants.push({...p,site:'courtyard'})
    }else gardens.push(p)
  }
  // The gym has an avenue on the street side, between the separated
  // footway and the kerb. Keep the forecourt and both crossings clear.
  if(w.sites?.druzhbaGate&&i>=-9&&i<=-8&&j===-6){
    const s=w.segments[6295]
    for(const [n,t] of [6.8,14.3,22.07,30.77,39.27,46.84,55.25,63.9,71.15,78.26,85.14,93.17,100.15,108.36].entries()){
      const p=along(s,t,6.45)
      if(!within(p.x,p.z)||!keepClear(w,restricted,p.x,p.z,1.016)||occupied(p.x,p.z,3.21))continue
      plants.push({...p,kind:n%3===0?2:0,angle:t,h:6.34+(n*3.48)%7.326,site:'verge',street:s.r.name,avenue:n%3?'poplar':'pollard'})
    }
  }
  // At Molodyozhnaya 29 the lane edge has no planted row. The conifer
  // is in the yard. Remove only three procedural stems after seeding.
  if(i===-66&&j===5&&w.sites?.molodyozhnaya68){
    for(let n=plants.length-1;n>=0;n--){
      const p=plants[n]
      if((p.site==='verge'||p.site==='yard')&&p.x>-8400&&p.x<-8383&&p.z>749&&p.z<752)plants.splice(n,1)
    }
  }
  const paths=pavedWalks.get(id)
  if(paths&&w.layers.suburbPlants)for(let k=plants.length-1;k>=0;k--){
    const p=plants[k]
    if((p.site==='yard'||p.site==='verge')&&paths.some(q=>w.doors[q.door]&&
      Math.abs(p.x-q.x)<.018&&Math.abs(p.z-q.z)<.018))plants.splice(k,1)
  }
  if(w.sites?.nagorny51&&i===26&&j===12){
    for(let n=plants.length-1;n>=0;n--){
      const p=plants[n]
      if(p.site==='verge'&&Math.abs(p.x-3357.3)<.25&&Math.abs(p.z-1631.9)<.25)plants.splice(n,1)
    }
  }
  // A generated verge tree stood in the new Komsomolskaya parking strip.
  if(i===2&&j===-6&&w.sites?.houseSquare){
    for(let n=plants.length-1;n>=0;n--){
      const p=plants[n]
      if(p.site==='verge'&&Math.hypot(p.x-361.57,p.z+687.72)<1.9)plants.splice(n,1)
    }
  }
  plantedCourts(w,id,i,j,plants,gardens,restricted,keepClear)
  if(w.sites?.druzhba&&i>=-9&&i<=-7&&j>=-8&&j<=-6){
    for(let n=plants.length-1;n>=0;n--)if(inBowl(plants[n].x,plants[n].z))plants.splice(n,1)
  }
  const result={plants,woods,restricted,gardens}
  tiles.set(id,result)
  if(tiles.size>286)tiles.delete(tiles.keys().next().value)
  return result
}

const sceneTrees=opening.set.filter(a=>a[0]==='birch').map(([,x,,z,,h])=>({x,z,h,kind:0}))
const block=x=>Math.floor(x/16)
const cell=(u,v)=>u*10000+v
const margin=3.25
export const trunkRadii=[.0142,.0214,.0196,.0167]
class Trunks{
  bins=new Map()
  track(w,p){
    const i=Math.floor(p.x/128),j=Math.floor(p.z/128)
    if(i===this.i&&j===this.j)return
    this.i=i
    this.j=j
    this.bins.clear()
    // One tile ahead of the car even at the edge of a cell. In ordinary
    // motion all three new strips were already prepared by terrain LOD.
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      for(const tree of forestTile(w,a,b).plants)this.add(tree)
    }
    for(const tree of sceneTrees)this.add(tree)
  }
  add({x,z,h,kind}){
    const r=trunkRadii[kind]*h
    const tree={x,z,r,top:h*.53}
    for(let u=block(x-margin);u<=block(x+margin);u++)for(let v=block(z-margin);v<=block(z+margin);v++){
      const key=cell(u,v)
      let group=this.bins.get(key)
      if(!group)this.bins.set(key,group=[])
      group.push(tree)
    }
  }
  hit(x,z,r,y){
    const reach=r>2.9?r:0
    const hi=block(x+reach),right=block(z+reach)
    for(let u=block(x-reach);u<=hi;u++)for(let v=block(z-reach);v<=right;v++){
      const group=this.bins.get(cell(u,v))
      if(group)for(const t of group){
        if(y>t.top)continue
        const girth=t.r*(y<.38?1.14:y<1.6?1:Math.max(.38,1-(y-1.6)*.127))
        if((x-t.x)**2+(z-t.z)**2<(r+girth)**2)return true
      }
    }
    return false
  }
}
export function trackWood(world,p){
  if(!world.structural)return
  const trunks=world.trunks??=new Trunks()
  trunks.track(world,p)
}
